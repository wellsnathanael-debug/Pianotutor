import { noteBus, type NoteInput } from './noteInput'

/** USB/Bluetooth MIDI keyboards via the Web MIDI API (Chrome/Edge). */
export class MidiInput implements NoteInput {
  private access: MIDIAccess | null = null

  static supported(): boolean {
    return typeof navigator !== 'undefined' && 'requestMIDIAccess' in navigator
  }

  async start(): Promise<void> {
    if (this.access) return
    this.access = await navigator.requestMIDIAccess()
    const attach = () => {
      this.access?.inputs.forEach((input) => {
        input.onmidimessage = (msg: MIDIMessageEvent) => {
          const data = msg.data
          if (!data || data.length < 3) return
          const status = data[0] & 0xf0
          const velocity = data[2]
          if (status === 0x90 && velocity > 0) {
            noteBus.emit({ midi: data[1], source: 'midi' })
          }
        }
      })
    }
    attach()
    this.access.onstatechange = attach // hot-plugging keyboards
  }

  stop(): void {
    this.access?.inputs.forEach((input) => {
      input.onmidimessage = null
    })
    if (this.access) this.access.onstatechange = null
    this.access = null
  }

  /** Number of connected MIDI inputs, for the setup screen. */
  deviceCount(): number {
    return this.access ? this.access.inputs.size : 0
  }
}

export const midiInput = new MidiInput()
