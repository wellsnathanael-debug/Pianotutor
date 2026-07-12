import { getAudioContext } from './context'
import { freqFromMidi } from '../music/theory'

// A lightweight additive piano-ish voice: a few harmonics with fast attack
// and exponential decay. Not a real piano, but warm and pleasant, and it
// ships in zero bytes of samples.

const HARMONICS: Array<{ mult: number; gain: number }> = [
  { mult: 1, gain: 0.6 },
  { mult: 2, gain: 0.25 },
  { mult: 3, gain: 0.12 },
  { mult: 4, gain: 0.05 },
  { mult: 5, gain: 0.03 },
]

let masterGain: GainNode | null = null

function getMaster(ctx: AudioContext): GainNode {
  if (!masterGain) {
    masterGain = ctx.createGain()
    masterGain.gain.value = 0.9
    masterGain.connect(ctx.destination)
  }
  return masterGain
}

export interface PlayingNote {
  stop: () => void
}

export function playNote(midi: number, durationSec = 1.2, velocity = 0.8): PlayingNote {
  const ctx = getAudioContext()
  const now = ctx.currentTime
  const freq = freqFromMidi(midi)
  const master = getMaster(ctx)

  const noteGain = ctx.createGain()
  noteGain.connect(master)

  // Fast attack, exponential decay shaped roughly like a struck string
  const peak = 0.28 * velocity
  noteGain.gain.setValueAtTime(0, now)
  noteGain.gain.linearRampToValueAtTime(peak, now + 0.008)
  noteGain.gain.exponentialRampToValueAtTime(peak * 0.35, now + 0.35)
  noteGain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec)

  const oscs: OscillatorNode[] = []
  for (const h of HARMONICS) {
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    // Slight stretch on upper harmonics sounds more piano-like
    osc.frequency.value = freq * h.mult * (1 + 0.0004 * h.mult * h.mult)
    const g = ctx.createGain()
    // Higher notes get relatively purer tone
    g.gain.value = h.gain / (1 + Math.max(0, midi - 72) * 0.06 * (h.mult - 1))
    osc.connect(g)
    g.connect(noteGain)
    osc.start(now)
    osc.stop(now + durationSec + 0.1)
    oscs.push(osc)
  }

  return {
    stop: () => {
      const t = ctx.currentTime
      noteGain.gain.cancelScheduledValues(t)
      noteGain.gain.setValueAtTime(noteGain.gain.value, t)
      noteGain.gain.exponentialRampToValueAtTime(0.0008, t + 0.12)
      for (const o of oscs) o.stop(t + 0.15)
    },
  }
}

/** Short click for the metronome; accented beat gets a higher pitch. */
export function playTick(accent: boolean): void {
  const ctx = getAudioContext()
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = 'square'
  osc.frequency.value = accent ? 1568 : 1047
  g.gain.setValueAtTime(0.12, now)
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.06)
  osc.connect(g)
  g.connect(getMaster(ctx))
  osc.start(now)
  osc.stop(now + 0.08)
}

/** Cheerful arpeggio for finishing a lesson. */
export function playFanfare(): void {
  const notes = [60, 64, 67, 72, 76]
  notes.forEach((n, i) => {
    setTimeout(() => playNote(n, 0.9, 0.7), i * 110)
  })
}
