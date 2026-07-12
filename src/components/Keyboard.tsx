import { useMemo, useRef } from 'react'
import { isBlackKey, noteLetter } from '../music/theory'
import { playNote } from '../audio/synth'
import { noteBus } from '../audio/noteInput'

interface Props {
  /** Lowest white key (midi) */
  low: number
  /** Highest white key (midi) */
  high: number
  /** Keys to highlight as "play me now" */
  targets: number[]
  /** Recently hit key for a green flash */
  lastHit: number | null
  /** Recently wrong key for a red flash */
  lastWrong: number | null
  showLabels: boolean
  /** When false the keyboard is display-only (mic/MIDI mode shows hints but touches still work as a fallback) */
  playable: boolean
}

/**
 * On-screen piano. Pressing a key sounds the synth and emits a touch
 * NoteEvent onto the shared bus, exactly like a mic or MIDI note.
 */
export function Keyboard({ low, high, targets, lastHit, lastWrong, showLabels, playable }: Props) {
  const activeRef = useRef<Map<number, { stop: () => void }>>(new Map())

  const whites = useMemo(() => {
    const list: number[] = []
    for (let m = low; m <= high; m++) if (!isBlackKey(m)) list.push(m)
    return list
  }, [low, high])

  const whiteWidthPct = 100 / whites.length

  const press = (midi: number) => {
    if (!playable) return
    const playing = playNote(midi, 2.5, 0.85)
    activeRef.current.set(midi, playing)
    noteBus.emit({ midi, source: 'touch' })
  }

  const release = (midi: number) => {
    activeRef.current.get(midi)?.stop()
    activeRef.current.delete(midi)
  }

  const keyClass = (midi: number, black: boolean) => {
    const classes = [black ? 'key black' : 'key white']
    if (targets.includes(midi)) classes.push('target')
    if (lastHit === midi) classes.push('hit')
    if (lastWrong === midi) classes.push('wrong')
    return classes.join(' ')
  }

  return (
    <div className="keyboard" role="group" aria-label="piano keyboard">
      {whites.map((midi, i) => (
        <button
          key={midi}
          className={keyClass(midi, false)}
          style={{ left: `${i * whiteWidthPct}%`, width: `${whiteWidthPct}%` }}
          onPointerDown={(e) => {
            e.preventDefault()
            press(midi)
          }}
          onPointerUp={() => release(midi)}
          onPointerLeave={() => release(midi)}
          aria-label={noteLetter(midi)}
        >
          {showLabels && <span className="key-label">{noteLetter(midi)}</span>}
          {midi === 60 && <span className="middle-c-dot" title="Middle C" />}
        </button>
      ))}
      {whites.map((midi, i) => {
        const black = midi + 1
        if (black > high || !isBlackKey(black)) return null
        return (
          <button
            key={black}
            className={keyClass(black, true)}
            style={{ left: `${(i + 0.68) * whiteWidthPct}%`, width: `${whiteWidthPct * 0.62}%` }}
            onPointerDown={(e) => {
              e.preventDefault()
              press(black)
            }}
            onPointerUp={() => release(black)}
            onPointerLeave={() => release(black)}
            aria-label={noteLetter(black)}
          />
        )
      })}
    </div>
  )
}
