import { useEffect, useState } from 'react'
import type { InputMethod } from '../audio/noteInput'
import { micInput } from '../audio/micInput'
import { midiInput, MidiInput } from '../audio/midiInput'
import { getAudioContext } from '../audio/context'
import { noteName } from '../music/theory'

interface Props {
  current: InputMethod
  onDone: (method: InputMethod) => void
  onClose: () => void
}

/**
 * Input-method chooser with a live microphone tester: kids play a note on
 * their real piano and see it detected on screen before starting lessons.
 */
export function SetupWizard({ current, onDone, onClose }: Props) {
  const [method, setMethod] = useState<InputMethod>(current)
  const [micState, setMicState] = useState<'idle' | 'asking' | 'live' | 'denied'>('idle')
  const [heard, setHeard] = useState<string | null>(null)
  const [level, setLevel] = useState(0)
  const [midiDevices, setMidiDevices] = useState<number | null>(null)

  // Poll the mic tester while live
  useEffect(() => {
    if (micState !== 'live') return
    const timer = window.setInterval(() => {
      setLevel(micInput.level)
      if (micInput.lastDetection) setHeard(noteName(micInput.lastDetection.midi))
    }, 80)
    return () => window.clearInterval(timer)
  }, [micState])

  // Stop the mic when the wizard goes away
  useEffect(() => () => micInput.stop(), [])

  const tryMic = async () => {
    setMethod('mic')
    setMicState('asking')
    try {
      getAudioContext()
      await micInput.start()
      setMicState('live')
    } catch {
      setMicState('denied')
    }
  }

  const tryMidi = async () => {
    setMethod('midi')
    if (!MidiInput.supported()) {
      setMidiDevices(-1)
      return
    }
    try {
      await midiInput.start()
      setMidiDevices(midiInput.deviceCount())
    } catch {
      setMidiDevices(-1)
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="overlay-card setup-card" onClick={(e) => e.stopPropagation()}>
        <h2>How will you play? 🎵</h2>
        <div className="input-options">
          <button className={`input-option ${method === 'mic' ? 'selected' : ''}`} onClick={tryMic} data-testid="input-mic">
            <span className="input-icon">🎤</span>
            <b>Microphone</b>
            <small>Play your real piano — I'll listen!</small>
          </button>
          <button
            className={`input-option ${method === 'midi' ? 'selected' : ''}`}
            onClick={tryMidi}
            data-testid="input-midi"
          >
            <span className="input-icon">🎹</span>
            <b>MIDI keyboard</b>
            <small>USB cable — the most accurate</small>
          </button>
          <button
            className={`input-option ${method === 'touch' ? 'selected' : ''}`}
            onClick={() => setMethod('touch')}
            data-testid="input-touch"
          >
            <span className="input-icon">👆</span>
            <b>Touch keys</b>
            <small>Tap the keys on this screen</small>
          </button>
        </div>

        {method === 'mic' && micState === 'live' && (
          <div className="mic-tester" data-testid="mic-tester">
            <div className="level-meter">
              <div className="level-fill" style={{ width: `${Math.round(level * 100)}%` }} />
            </div>
            <div className="heard-note">{heard ? `I hear: ${heard} 🎶` : 'Play a note on your piano…'}</div>
          </div>
        )}
        {method === 'mic' && micState === 'denied' && (
          <p className="warn">Microphone was blocked. Allow it in your browser settings, or use touch keys.</p>
        )}
        {method === 'midi' && midiDevices !== null && (
          <p className={midiDevices > 0 ? 'ok' : 'warn'}>
            {midiDevices > 0
              ? `Found ${midiDevices} MIDI keyboard${midiDevices > 1 ? 's' : ''} ✓`
              : midiDevices === -1
                ? 'MIDI is not available in this browser — try Chrome, or use another input.'
                : 'No MIDI keyboard found — plug one in and tap again.'}
          </p>
        )}

        <div className="overlay-buttons">
          <button className="btn big" onClick={onClose}>
            Cancel
          </button>
          <button className="btn big primary" onClick={() => onDone(method)} data-testid="setup-done">
            Use {method === 'mic' ? 'microphone' : method === 'midi' ? 'MIDI' : 'touch keys'} ✓
          </button>
        </div>
      </div>
    </div>
  )
}
