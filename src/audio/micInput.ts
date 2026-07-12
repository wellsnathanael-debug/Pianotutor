import { getAudioContext } from './context'
import { detectPitch } from './pitchDetector'
import { midiFromFreq, centsOff } from '../music/theory'
import { noteBus, type NoteInput } from './noteInput'

const FRAME_SIZE = 2048
const CONFIRM_FRAMES = 2 // consecutive agreeing frames before we trust a note
const RETRIGGER_QUIET_FRAMES = 3 // frames of silence before the same note can fire again
const CENTS_TOLERANCE = 60

/**
 * Listens to the microphone, runs pitch detection on a short loop, and emits
 * a NoteEvent when a new note is confidently heard. Emits once per struck
 * note: the same pitch must drop out (decay/release) before it can trigger
 * again, so a sustained note doesn't spam events.
 */
export class MicInput implements NoteInput {
  private stream: MediaStream | null = null
  private analyser: AnalyserNode | null = null
  private source: MediaStreamAudioSourceNode | null = null
  private timer: number | null = null
  private buffer = new Float32Array(FRAME_SIZE)

  private candidateMidi: number | null = null
  private candidateCount = 0
  private activeMidi: number | null = null
  private quietCount = 0

  /** Most recent detection, for the mic-test UI. */
  lastDetection: { midi: number; freq: number; clarity: number } | null = null
  /** Current input level 0..1 for a level meter. */
  level = 0

  async start(): Promise<void> {
    if (this.stream) return
    const ctx = getAudioContext()
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: true,
      },
    })
    this.source = ctx.createMediaStreamSource(this.stream)
    this.analyser = ctx.createAnalyser()
    this.analyser.fftSize = FRAME_SIZE
    this.source.connect(this.analyser)
    // ~25ms cadence: fast enough to feel instant, cheap enough for tablets
    this.timer = window.setInterval(() => this.tick(ctx.sampleRate), 25)
  }

  stop(): void {
    if (this.timer !== null) {
      clearInterval(this.timer)
      this.timer = null
    }
    this.source?.disconnect()
    this.analyser = null
    this.source = null
    this.stream?.getTracks().forEach((t) => t.stop())
    this.stream = null
    this.candidateMidi = null
    this.candidateCount = 0
    this.activeMidi = null
    this.lastDetection = null
    this.level = 0
  }

  private tick(sampleRate: number): void {
    if (!this.analyser) return
    this.analyser.getFloatTimeDomainData(this.buffer)

    let rms = 0
    for (let i = 0; i < this.buffer.length; i++) rms += this.buffer[i] * this.buffer[i]
    rms = Math.sqrt(rms / this.buffer.length)
    this.level = Math.min(1, rms * 12)

    const result = detectPitch(this.buffer, sampleRate)
    if (!result) {
      this.lastDetection = null
      this.candidateMidi = null
      this.candidateCount = 0
      this.quietCount++
      if (this.quietCount >= RETRIGGER_QUIET_FRAMES) {
        this.activeMidi = null
      }
      return
    }

    this.quietCount = 0
    const midi = midiFromFreq(result.freq)
    // Reject detections that land between keys — usually noise
    if (Math.abs(centsOff(result.freq, midi)) > CENTS_TOLERANCE) return
    this.lastDetection = { midi, freq: result.freq, clarity: result.clarity }

    if (midi === this.activeMidi) return // still ringing, already reported

    if (midi === this.candidateMidi) {
      this.candidateCount++
    } else {
      this.candidateMidi = midi
      this.candidateCount = 1
    }

    if (this.candidateCount >= CONFIRM_FRAMES) {
      this.activeMidi = midi
      this.candidateMidi = null
      this.candidateCount = 0
      noteBus.emit({ midi, source: 'mic' })
    }
  }
}

export const micInput = new MicInput()
