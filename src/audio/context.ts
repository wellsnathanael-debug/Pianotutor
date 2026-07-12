let ctx: AudioContext | null = null

/** Lazily create the shared AudioContext (must be after a user gesture on iOS). */
export function getAudioContext(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext()
  }
  if (ctx.state === 'suspended') {
    void ctx.resume()
  }
  return ctx
}
