// A unified "note played" event stream, whatever the source:
// microphone pitch detection, a USB MIDI keyboard, or the on-screen keys.

export type InputMethod = 'mic' | 'midi' | 'touch'

export interface NoteEvent {
  midi: number
  source: InputMethod
}

export type NoteListener = (event: NoteEvent) => void

export interface NoteInput {
  start: () => Promise<void>
  stop: () => void
}

/** Tiny emitter the app subscribes to; every input source pushes into it. */
class NoteBus {
  private listeners = new Set<NoteListener>()

  subscribe(listener: NoteListener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  emit(event: NoteEvent): void {
    for (const l of this.listeners) l(event)
  }
}

export const noteBus = new NoteBus()
