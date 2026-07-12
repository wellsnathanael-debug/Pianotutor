import { describe, expect, it } from 'vitest'
import { detectPitch } from './pitchDetector'
import { freqFromMidi, midiFromFreq } from '../music/theory'

const SAMPLE_RATE = 44100
const N = 2048

function sine(freq: number, amplitude = 0.5): Float32Array {
  const buf = new Float32Array(N)
  for (let i = 0; i < N; i++) buf[i] = amplitude * Math.sin((2 * Math.PI * freq * i) / SAMPLE_RATE)
  return buf
}

/** A few harmonics with decaying amplitude — closer to a real piano note. */
function pianoish(freq: number): Float32Array {
  const buf = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    const t = i / SAMPLE_RATE
    buf[i] =
      0.5 * Math.sin(2 * Math.PI * freq * t) +
      0.25 * Math.sin(2 * Math.PI * 2 * freq * t + 0.3) +
      0.12 * Math.sin(2 * Math.PI * 3 * freq * t + 1.1)
  }
  return buf
}

describe('detectPitch', () => {
  it.each([
    ['C3', 48],
    ['C4 (middle C)', 60],
    ['E4', 64],
    ['G4', 67],
    ['A4', 69],
    ['C5', 72],
    ['C6', 84],
  ])('detects a pure sine at %s', (_name, midi) => {
    const freq = freqFromMidi(midi)
    const result = detectPitch(sine(freq), SAMPLE_RATE)
    expect(result).not.toBeNull()
    expect(midiFromFreq(result!.freq)).toBe(midi)
    // within 20 cents of the true pitch
    expect(Math.abs(1200 * Math.log2(result!.freq / freq))).toBeLessThan(20)
  })

  it.each([
    ['A2', 45],
    ['C4', 60],
    ['G4', 67],
    ['C5', 72],
  ])('detects a harmonic-rich tone at %s without octave errors', (_name, midi) => {
    const freq = freqFromMidi(midi)
    const result = detectPitch(pianoish(freq), SAMPLE_RATE)
    expect(result).not.toBeNull()
    expect(midiFromFreq(result!.freq)).toBe(midi)
  })

  it('returns null for silence', () => {
    expect(detectPitch(new Float32Array(N), SAMPLE_RATE)).toBeNull()
  })

  it('returns null for very quiet signals', () => {
    expect(detectPitch(sine(440, 0.002), SAMPLE_RATE)).toBeNull()
  })

  it('returns null for white noise', () => {
    const buf = new Float32Array(N)
    let seed = 42
    for (let i = 0; i < N; i++) {
      // deterministic pseudo-random noise
      seed = (seed * 1103515245 + 12345) & 0x7fffffff
      buf[i] = (seed / 0x7fffffff) * 0.6 - 0.3
    }
    expect(detectPitch(buf, SAMPLE_RATE)).toBeNull()
  })

  it('reports high clarity for clean tones', () => {
    const result = detectPitch(sine(440), SAMPLE_RATE)
    expect(result!.clarity).toBeGreaterThan(0.95)
  })
})
