// Core music theory helpers shared across the app.

export const NOTE_LETTERS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const

/** e.g. 60 -> "C4" (middle C) */
export function noteName(midi: number): string {
  const letter = NOTE_LETTERS[((midi % 12) + 12) % 12]
  const octave = Math.floor(midi / 12) - 1
  return `${letter}${octave}`
}

/** Just the letter part, e.g. 61 -> "C#" */
export function noteLetter(midi: number): string {
  return NOTE_LETTERS[((midi % 12) + 12) % 12]
}

export function isBlackKey(midi: number): boolean {
  return noteLetter(midi).includes('#')
}

export function freqFromMidi(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

export function midiFromFreq(freq: number): number {
  return Math.round(69 + 12 * Math.log2(freq / 440))
}

/** Signed distance in cents from `freq` to the exact pitch of `midi`. */
export function centsOff(freq: number, midi: number): number {
  return 1200 * Math.log2(freq / freqFromMidi(midi))
}

/**
 * Diatonic step index used for vertical staff placement.
 * C=0 D=1 E=2 F=3 G=4 A=5 B=6, plus 7 per octave. Sharps share the
 * step of their natural (drawn with a # marker).
 */
export function diatonicStep(midi: number): number {
  const semitone = ((midi % 12) + 12) % 12
  const stepInOctave = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][semitone]
  const octave = Math.floor(midi / 12) - 1
  return octave * 7 + stepInOctave
}
