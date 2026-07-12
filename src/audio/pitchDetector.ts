// Monophonic pitch detection using the McLeod Pitch Method (MPM).
// Reference: McLeod & Wyvill, "A Smarter Way to Find Pitch" (2005).
// Works well for single piano notes picked up by a microphone.

export interface PitchResult {
  /** Detected fundamental frequency in Hz */
  freq: number
  /** 0..1 — how periodic the signal is. >0.9 is a confident note. */
  clarity: number
}

const MIN_FREQ = 55 // A1
const MAX_FREQ = 2100 // ~C7

/**
 * Detect the pitch of a mono audio buffer. Returns null when the signal is
 * too quiet or not periodic enough (silence, noise, key clicks).
 */
export function detectPitch(
  buffer: Float32Array,
  sampleRate: number,
  clarityThreshold = 0.88,
  rmsThreshold = 0.008,
): PitchResult | null {
  const n = buffer.length

  let rms = 0
  for (let i = 0; i < n; i++) rms += buffer[i] * buffer[i]
  rms = Math.sqrt(rms / n)
  if (rms < rmsThreshold) return null

  const maxLag = Math.min(n - 1, Math.floor(sampleRate / MIN_FREQ))
  const minLag = Math.max(2, Math.floor(sampleRate / MAX_FREQ))

  // NSDF: n'(tau) = 2*acf(tau) / (m(0..n-tau) power terms)
  const nsdf = new Float32Array(maxLag + 1)
  for (let tau = minLag; tau <= maxLag; tau++) {
    let acf = 0
    let m = 0
    for (let i = 0; i < n - tau; i++) {
      const a = buffer[i]
      const b = buffer[i + tau]
      acf += a * b
      m += a * a + b * b
    }
    nsdf[tau] = m > 0 ? (2 * acf) / m : 0
  }

  // Peak picking: find all positive-slope zero crossings, take the highest
  // maximum between each crossing pair, then choose the first peak above
  // k * highest overall peak (avoids octave errors).
  const peaks: Array<{ tau: number; value: number }> = []
  let tau = minLag
  // skip the initial region while nsdf is still positive from lag 0
  while (tau <= maxLag && nsdf[tau] > 0) tau++
  while (tau <= maxLag) {
    // advance to positive crossing
    while (tau <= maxLag && nsdf[tau] <= 0) tau++
    if (tau > maxLag) break
    let bestTau = tau
    let bestVal = nsdf[tau]
    while (tau <= maxLag && nsdf[tau] > 0) {
      if (nsdf[tau] > bestVal) {
        bestVal = nsdf[tau]
        bestTau = tau
      }
      tau++
    }
    peaks.push({ tau: bestTau, value: bestVal })
  }
  if (peaks.length === 0) return null

  const highest = Math.max(...peaks.map((p) => p.value))
  if (highest < clarityThreshold) return null
  const chosen = peaks.find((p) => p.value >= 0.9 * highest)!

  // Parabolic interpolation around the chosen peak for sub-sample accuracy
  const t = chosen.tau
  let refinedTau = t
  if (t > minLag && t < maxLag) {
    const a = nsdf[t - 1]
    const b = nsdf[t]
    const c = nsdf[t + 1]
    const denom = a - 2 * b + c
    if (Math.abs(denom) > 1e-12) {
      refinedTau = t + (0.5 * (a - c)) / denom
    }
  }

  const freq = sampleRate / refinedTau
  if (freq < MIN_FREQ || freq > MAX_FREQ) return null
  return { freq, clarity: chosen.value }
}
