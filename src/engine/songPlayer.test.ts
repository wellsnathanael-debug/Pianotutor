import { describe, expect, it } from 'vitest'
import { SongPlayer } from './songPlayer'
import { computeResult } from './scoring'
import { melody, song } from '../content/builder'
import type { LessonResult } from './scoring'

const testSong = song('test', 'Test', 60, 4, melody('R', 4, 'C D E:2'))

function tickUntil(player: SongPlayer, predicate: () => boolean, maxSeconds = 60): void {
  let elapsed = 0
  while (!predicate() && elapsed < maxSeconds) {
    player.tick(1 / 60)
    elapsed += 1 / 60
  }
}

describe('SongPlayer wait mode', () => {
  it('parks the playhead on the first note until it is played', () => {
    const player = new SongPlayer(testSong, 'wait')
    tickUntil(player, () => player.waiting)
    expect(player.waiting).toBe(true)
    expect(player.position).toBe(0) // first note start
    expect(player.targetNotes.map((n) => n.midi)).toEqual([60])

    // Playhead must not move while waiting
    player.tick(1)
    expect(player.position).toBe(0)
  })

  it('advances past a note when the right key is played', () => {
    const player = new SongPlayer(testSong, 'wait')
    tickUntil(player, () => player.waiting)
    expect(player.handleInput(60)).toBe('hit')
    tickUntil(player, () => player.waiting)
    expect(player.position).toBe(1) // parked on D
    expect(player.targetNotes.map((n) => n.midi)).toEqual([62])
  })

  it('counts wrong keys while waiting', () => {
    const player = new SongPlayer(testSong, 'wait')
    tickUntil(player, () => player.waiting)
    expect(player.handleInput(65)).toBe('wrong')
    expect(player.wrongCount).toBe(1)
    expect(player.handleInput(60)).toBe('hit')
  })

  it('finishes after all notes are played and reports a result', () => {
    let result: LessonResult | null = null
    const player = new SongPlayer(testSong, 'wait', { onFinish: (r) => (result = r) })
    for (const midi of [60, 62, 64]) {
      tickUntil(player, () => player.waiting)
      player.handleInput(midi)
    }
    tickUntil(player, () => player.finished)
    expect(player.finished).toBe(true)
    expect(result).not.toBeNull()
    expect(result!.hit).toBe(3)
    expect(result!.missed).toBe(0)
  })

  it('requires every note of a chord', () => {
    const chordSong = song('chord', 'Chord', 60, 4, [
      { midi: 60, start: 0, duration: 2, hand: 'R' },
      { midi: 64, start: 0, duration: 2, hand: 'R' },
    ])
    const player = new SongPlayer(chordSong, 'wait')
    tickUntil(player, () => player.waiting)
    expect(player.targetNotes).toHaveLength(2)
    player.handleInput(60)
    expect(player.targetNotes.map((n) => n.midi)).toEqual([64])
    player.tick(1)
    expect(player.position).toBe(0) // still waiting on the second chord note
    player.handleInput(64)
    player.tick(0.1)
    expect(player.position).toBeGreaterThan(0)
  })
})

describe('SongPlayer tempo mode', () => {
  it('marks unplayed notes as missed and finishes', () => {
    let result: LessonResult | null = null
    const player = new SongPlayer(testSong, 'tempo', { onFinish: (r) => (result = r) })
    tickUntil(player, () => player.finished)
    expect(result!.missed).toBe(3)
    expect(result!.hit).toBe(0)
    expect(result!.stars).toBe(1)
  })

  it('hits notes played inside the timing window', () => {
    let result: LessonResult | null = null
    const player = new SongPlayer(testSong, 'tempo', { onFinish: (r) => (result = r) })
    const plan = new Map([
      [60, false],
      [62, false],
      [64, false],
    ])
    tickUntil(player, () => {
      for (const [midi] of plan) {
        const note = player.notes.find((n) => n.midi === midi)!
        if (!plan.get(midi) && Math.abs(player.position - note.start) < 0.1 && player.position >= note.start) {
          player.handleInput(midi)
          plan.set(midi, true)
        }
      }
      return player.finished
    })
    expect(result!.hit).toBe(3)
    expect(result!.missed).toBe(0)
    expect(result!.stars).toBe(3)
  })

  it('counts a press with no nearby note as wrong', () => {
    const player = new SongPlayer(testSong, 'tempo')
    // still in the lead-in bar, nothing near the playhead
    expect(player.handleInput(72)).toBe('wrong')
    expect(player.wrongCount).toBe(1)
  })
})

describe('SongPlayer demo mode', () => {
  it('auto-plays every note and ignores input', () => {
    const played: number[] = []
    const player = new SongPlayer(testSong, 'demo', { onAutoPlay: (n) => played.push(n.midi) })
    expect(player.handleInput(60)).toBe('ignored')
    tickUntil(player, () => player.finished)
    expect(played).toEqual([60, 62, 64])
  })
})

describe('computeResult', () => {
  it('gives 3 stars for a near-perfect run', () => {
    expect(computeResult({ hit: 20, missed: 0, wrong: 1 }).stars).toBe(3)
  })
  it('gives 2 stars for a decent run', () => {
    expect(computeResult({ hit: 15, missed: 5, wrong: 3 }).stars).toBe(2)
  })
  it('gives 1 star for a rough run', () => {
    expect(computeResult({ hit: 5, missed: 15, wrong: 10 }).stars).toBe(1)
  })
})
