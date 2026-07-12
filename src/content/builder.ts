import type { Hand, Song, SongNote } from '../music/types'
import { NOTE_LETTERS } from '../music/theory'

// Terse melody notation so songs stay readable:
//   "C D E:2"        -> C4 (1 beat), D4 (1 beat), E4 (2 beats)
//   "G3:1.5 A3:0.5"  -> explicit octaves and durations
//   "C/1"            -> finger hint 1 (duration and finger combine in any order)
//   "R:2"            -> rest for 2 beats
// Bars can be separated with | (ignored, purely visual).

const TOKEN = /^([A-GR])(#?)(\d)?((?::[\d.]+|\/[1-5])*)$/

export function melody(hand: Hand, defaultOctave: number, source: string, startBeat = 0): SongNote[] {
  const notes: SongNote[] = []
  let t = startBeat
  for (const raw of source.split(/[\s|]+/)) {
    if (!raw) continue
    const m = TOKEN.exec(raw)
    if (!m) throw new Error(`Bad note token: "${raw}"`)
    const [, letter, sharp, octaveStr, modifiers] = m
    let duration = 1
    let finger: number | undefined
    for (const mod of modifiers.match(/:[\d.]+|\/[1-5]/g) ?? []) {
      if (mod.startsWith(':')) duration = parseFloat(mod.slice(1))
      else finger = parseInt(mod.slice(1), 10)
    }
    if (letter === 'R') {
      t += duration
      continue
    }
    const octave = octaveStr ? parseInt(octaveStr, 10) : defaultOctave
    const semitone = NOTE_LETTERS.indexOf((letter + sharp) as (typeof NOTE_LETTERS)[number])
    const midi = (octave + 1) * 12 + semitone
    const note: SongNote = { midi, start: t, duration, hand }
    if (finger) note.finger = finger
    notes.push(note)
    t += duration
  }
  return notes
}

export function song(
  id: string,
  title: string,
  bpm: number,
  beatsPerBar: number,
  ...parts: SongNote[][]
): Song {
  const notes = parts.flat().sort((a, b) => a.start - b.start || a.midi - b.midi)
  return { id, title, bpm, beatsPerBar, notes }
}
