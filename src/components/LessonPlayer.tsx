import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Course, Lesson } from '../music/types'
import { SongPlayer, type PlayMode } from '../engine/songPlayer'
import type { LessonResult } from '../engine/scoring'
import { StaffRenderer, type StaffHandle, type StaffEffects } from '../notation/StaffRenderer'
import { Keyboard } from './Keyboard'
import { noteBus } from '../audio/noteInput'
import { micInput } from '../audio/micInput'
import { midiInput } from '../audio/midiInput'
import { playNote, playTick, playFanfare } from '../audio/synth'
import { getAudioContext } from '../audio/context'
import type { Profile } from '../state/progress'
import { Stars } from './Stars'

interface Props {
  course: Course
  lesson: Lesson
  profile: Profile
  onEarnStars: (lessonId: string, stars: number) => void
  onExit: () => void
}

type Phase = 'intro' | 'playing' | 'done'

export function LessonPlayer({ course, lesson, profile, onEarnStars, onExit }: Props) {
  const [phase, setPhase] = useState<Phase>('intro')
  const [mode, setMode] = useState<PlayMode>('wait')
  const [result, setResult] = useState<LessonResult | null>(null)
  const [targets, setTargets] = useState<number[]>([])
  const [lastHit, setLastHit] = useState<number | null>(null)
  const [lastWrong, setLastWrong] = useState<number | null>(null)
  const [countIn, setCountIn] = useState<number | null>(null)
  const [progress, setProgress] = useState(0)

  const playerRef = useRef<SongPlayer | null>(null)
  const staffRef = useRef<StaffHandle>(null)
  const effects = useRef<StaffEffects>({ wrongAt: -1e9, hitAt: -1e9, hitMidi: 60 })
  const rafRef = useRef(0)
  const clearHitTimer = useRef(0)
  const clearWrongTimer = useRef(0)

  // Keyboard range: song notes rounded out to white-key boundaries (C/F low,
  // E/B high) and widened to a comfortable minimum, so keys stay big.
  const [kbLow, kbHigh] = useMemo(() => {
    const midis = lesson.song.notes.map((n) => n.midi)
    let low = Math.min(...midis)
    low -= low % 12 < 5 ? low % 12 : (low % 12) - 5
    let high = Math.max(...midis)
    high += high % 12 <= 4 ? 4 - (high % 12) : 11 - (high % 12)
    while (high - low < 17) {
      if (high <= 72) high += 12
      else low -= 12
    }
    return [low, high]
  }, [lesson])

  const totalNotes = lesson.song.notes.length

  const startRun = useCallback(
    (runMode: PlayMode) => {
      getAudioContext() // unlock audio on this user gesture (iOS)
      const player = new SongPlayer(lesson.song, runMode, {
        onBeat: (beat) => {
          if (runMode !== 'wait' || player.position < 0) playTick(beat === 0)
        },
        onAutoPlay: (note) => playNote(note.midi, (note.duration / player.beatsPerSecond) * 0.95),
        onHit: (note) => {
          effects.current.hitAt = performance.now()
          effects.current.hitMidi = note.midi
          setLastHit(note.midi)
          window.clearTimeout(clearHitTimer.current)
          clearHitTimer.current = window.setTimeout(() => setLastHit(null), 250)
        },
        onWrong: (midi) => {
          effects.current.wrongAt = performance.now()
          setLastWrong(midi)
          window.clearTimeout(clearWrongTimer.current)
          clearWrongTimer.current = window.setTimeout(() => setLastWrong(null), 350)
        },
        onFinish: (r) => {
          playFanfare()
          const stars = runMode === 'wait' ? 1 : r.stars
          if (runMode !== 'demo') {
            setResult(runMode === 'wait' ? { ...r, stars: 1 } : r)
            onEarnStars(lesson.id, stars)
          } else {
            setResult(null)
          }
          setPhase('done')
        },
      })
      playerRef.current = player
      setMode(runMode)
      setResult(null)
      setProgress(0)
      setPhase('playing')
    },
    [lesson, onEarnStars],
  )

  // Animation loop while playing
  useEffect(() => {
    if (phase !== 'playing') return
    let last = performance.now()
    let prevTargets = ''
    let prevCount: number | null = null
    const loop = (now: number) => {
      const player = playerRef.current
      if (!player) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      player.tick(dt)
      staffRef.current?.draw()

      const t = player.mode === 'demo' ? [] : player.targetNotes.map((n) => n.midi)
      const key = t.join(',')
      if (key !== prevTargets) {
        prevTargets = key
        setTargets(t)
      }
      const displayCount = player.position < 0 ? Math.ceil(-player.position) : null
      if (displayCount !== prevCount) {
        prevCount = displayCount
        setCountIn(displayCount)
      }
      const hit = player.notes.filter((n) => n.state !== 'upcoming').length
      setProgress(hit)

      if (!player.finished) rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [phase, mode])

  // Feed played notes into the engine
  useEffect(() => {
    return noteBus.subscribe((event) => {
      playerRef.current?.handleInput(event.midi)
    })
  }, [])

  // Start/stop mic or MIDI listening with the lesson screen
  useEffect(() => {
    if (profile.input === 'mic') {
      micInput.start().catch(() => {
        /* permission denied — touch keyboard still works */
      })
      return () => micInput.stop()
    }
    if (profile.input === 'midi' && MidiSupported()) {
      midiInput.start().catch(() => {})
      return () => midiInput.stop()
    }
  }, [profile.input])

  const stop = () => {
    playerRef.current = null
    setPhase('intro')
    setTargets([])
    setCountIn(null)
  }

  const bestStars = profile.stars[lesson.id] ?? 0

  return (
    <div className="lesson-screen">
      <header className="lesson-header">
        <button className="btn ghost" onClick={onExit} aria-label="back">
          ←
        </button>
        <div className="lesson-title-block">
          <span className="lesson-course" style={{ color: course.color }}>
            {course.emoji} {course.title}
          </span>
          <h1>{lesson.title}</h1>
        </div>
        <div className="lesson-header-right">
          <div className="progress-pill">
            {phase === 'playing' ? `${progress}/${totalNotes}` : <Stars count={bestStars} size={16} />}
          </div>
          {phase === 'playing' && (
            <button className="btn ghost" onClick={stop} aria-label="stop">
              ✕
            </button>
          )}
        </div>
      </header>

      <div className="staff-area">
        {playerRef.current ? (
          <StaffRenderer ref={staffRef} player={playerRef.current} showLetters={lesson.showLetters} effects={effects} />
        ) : (
          <div className="staff-placeholder">🎼</div>
        )}

        {phase === 'intro' && (
          <div className="overlay">
            <div className="overlay-card">
              <h2>{lesson.title}</h2>
              <p className="muted">{lesson.subtitle}</p>
              <div className="overlay-buttons">
                <button className="btn big primary" onClick={() => startRun('wait')} data-testid="start-learn">
                  🎹 Learn
                </button>
                <button className="btn big" onClick={() => startRun('demo')} data-testid="start-listen">
                  👂 Listen
                </button>
                <button
                  className="btn big gold"
                  onClick={() => startRun('tempo')}
                  disabled={bestStars < 1}
                  title={bestStars < 1 ? 'Finish Learn mode first!' : undefined}
                  data-testid="start-play"
                >
                  ⭐ Play with music
                </button>
              </div>
              {profile.input === 'mic' && (
                <p className="mic-hint">🎤 Listening for your piano — play the glowing notes!</p>
              )}
            </div>
          </div>
        )}

        {phase === 'playing' && countIn !== null && countIn > 0 && (
          <div className="count-in" key={countIn}>
            {countIn}
          </div>
        )}

        {phase === 'done' && (
          <div className="overlay">
            <div className="overlay-card celebrate" data-testid="done-card">
              {result ? (
                <>
                  <Stars count={result.stars} size={44} animate />
                  <h2>{result.stars >= 3 ? 'Perfect!' : result.stars === 2 ? 'Great job!' : 'You did it!'}</h2>
                  <p className="muted">
                    {result.hit} notes hit · {result.accuracy}% accuracy
                  </p>
                </>
              ) : (
                <h2>Nice listening! 👂</h2>
              )}
              <div className="overlay-buttons">
                <button className="btn big" onClick={() => startRun(mode === 'demo' ? 'demo' : mode)}>
                  🔁 {mode === 'demo' ? 'Listen again' : 'Try again'}
                </button>
                {mode === 'wait' && (
                  <button className="btn big gold" onClick={() => startRun('tempo')}>
                    ⭐ Play with music
                  </button>
                )}
                <button className="btn big primary" onClick={onExit} data-testid="lesson-done">
                  ✔ Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <Keyboard
        low={kbLow}
        high={kbHigh}
        targets={phase === 'playing' ? targets : []}
        lastHit={lastHit}
        lastWrong={lastWrong}
        showLabels={lesson.showLetters}
        playable={phase === 'playing' && mode !== 'demo'}
      />
    </div>
  )
}

function MidiSupported(): boolean {
  return 'requestMIDIAccess' in navigator
}
