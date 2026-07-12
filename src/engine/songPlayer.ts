import type { Song, SongNote } from '../music/types'
import { computeResult, type LessonResult } from './scoring'

export type PlayMode = 'wait' | 'tempo' | 'demo'
export type NoteState = 'upcoming' | 'hit' | 'missed'

export interface PlayerNote extends SongNote {
  index: number
  state: NoteState
}

export interface SongPlayerCallbacks {
  /** A metronome beat crossed (tempo/demo lead-in and playback) */
  onBeat?: (beatInBar: number) => void
  /** The song should sound this note itself (demo mode) */
  onAutoPlay?: (note: PlayerNote) => void
  /** Kid pressed a wrong key */
  onWrong?: (midi: number) => void
  /** Kid hit a note */
  onHit?: (note: PlayerNote) => void
  onFinish?: (result: LessonResult) => void
}

/** How far (in beats) from a note's start a tempo-mode press still counts. */
const HIT_WINDOW_BEATS = 0.55
/** Extra scroll time after the last note before the lesson ends. */
const TAIL_BEATS = 3

/**
 * The core game loop, UI-agnostic so it can be unit tested.
 * Call tick(dtSeconds) every animation frame; feed key presses to handleInput.
 */
export class SongPlayer {
  readonly song: Song
  readonly mode: PlayMode
  readonly notes: PlayerNote[]

  /** Current playhead position in beats. Starts before 0 for a lead-in. */
  position: number
  finished = false
  /** True in wait mode while the playhead is parked on a note */
  waiting = false
  wrongCount = 0

  private cb: SongPlayerCallbacks
  private lastBeat: number
  private readonly leadInBeats: number

  constructor(song: Song, mode: PlayMode, callbacks: SongPlayerCallbacks = {}) {
    this.song = song
    this.mode = mode
    this.cb = callbacks
    this.notes = [...song.notes]
      .sort((a, b) => a.start - b.start || a.midi - b.midi)
      .map((n, i) => ({ ...n, index: i, state: 'upcoming' as NoteState }))
    this.leadInBeats = mode === 'wait' ? 2 : song.beatsPerBar
    this.position = -this.leadInBeats
    this.lastBeat = Math.floor(this.position)
  }

  get beatsPerSecond(): number {
    return this.song.bpm / 60
  }

  private get endPosition(): number {
    const last = this.notes[this.notes.length - 1]
    return (last ? last.start + last.duration : 0) + TAIL_BEATS
  }

  /** The next notes the kid must play (same start = chord). Wait mode only. */
  get targetNotes(): PlayerNote[] {
    const next = this.notes.find((n) => n.state === 'upcoming')
    if (!next) return []
    return this.notes.filter((n) => n.state === 'upcoming' && n.start === next.start)
  }

  tick(dtSec: number): void {
    if (this.finished) return
    let newPos = this.position + dtSec * this.beatsPerSecond

    if (this.mode === 'wait') {
      const targets = this.targetNotes
      if (targets.length > 0 && newPos >= targets[0].start) {
        newPos = targets[0].start
        this.waiting = true
      } else {
        this.waiting = false
      }
    }

    if (this.mode === 'demo') {
      for (const n of this.notes) {
        if (n.state === 'upcoming' && n.start <= newPos) {
          n.state = 'hit'
          this.cb.onAutoPlay?.(n)
        }
      }
    }

    if (this.mode === 'tempo') {
      for (const n of this.notes) {
        if (n.state === 'upcoming' && newPos > n.start + HIT_WINDOW_BEATS) {
          n.state = 'missed'
        }
      }
    }

    // Metronome beats (also gives wait mode a sense of pulse during lead-in)
    const beat = Math.floor(newPos)
    if (beat > this.lastBeat) {
      this.lastBeat = beat
      const beatInBar = ((beat % this.song.beatsPerBar) + this.song.beatsPerBar) % this.song.beatsPerBar
      if (this.mode !== 'wait' || newPos < 0) this.cb.onBeat?.(beatInBar)
    }

    this.position = newPos

    if (this.position >= this.endPosition && this.notes.every((n) => n.state !== 'upcoming')) {
      this.finish()
    } else if (this.mode !== 'wait' && this.position >= this.endPosition) {
      this.finish()
    }
  }

  /** Feed a played note (from mic, MIDI, or touch). */
  handleInput(midi: number): 'hit' | 'wrong' | 'ignored' {
    if (this.finished || this.mode === 'demo') return 'ignored'

    if (this.mode === 'wait') {
      const targets = this.targetNotes
      if (targets.length === 0) return 'ignored'
      const match = targets.find((n) => n.midi === midi)
      if (match) {
        match.state = 'hit'
        // Release the playhead once the whole chord at this position is done
        const remaining = this.targetNotes
        if (remaining.length === 0 || remaining[0].start !== match.start) this.waiting = false
        this.cb.onHit?.(match)
        return 'hit'
      }
      // Only count as wrong while actually waiting at the note
      if (this.waiting) {
        this.wrongCount++
        this.cb.onWrong?.(midi)
        return 'wrong'
      }
      return 'ignored'
    }

    // Tempo mode: match the nearest upcoming note of this pitch within the window
    let best: PlayerNote | null = null
    let bestDist = Infinity
    for (const n of this.notes) {
      if (n.state !== 'upcoming' || n.midi !== midi) continue
      const dist = Math.abs(n.start - this.position)
      if (dist <= HIT_WINDOW_BEATS && dist < bestDist) {
        best = n
        bestDist = dist
      }
    }
    if (best) {
      best.state = 'hit'
      this.cb.onHit?.(best)
      return 'hit'
    }
    this.wrongCount++
    this.cb.onWrong?.(midi)
    return 'wrong'
  }

  private finish(): void {
    if (this.finished) return
    this.finished = true
    const hit = this.notes.filter((n) => n.state === 'hit').length
    const missed = this.notes.filter((n) => n.state === 'missed').length
    this.cb.onFinish?.(computeResult({ hit, missed, wrong: this.wrongCount }))
  }
}
