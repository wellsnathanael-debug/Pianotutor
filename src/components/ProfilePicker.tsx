import { useState } from 'react'
import type { Profile } from '../state/progress'
import { createProfile } from '../state/progress'
import { Logo } from './Logo'

const AVATARS = ['🦁', '🐼', '🦄', '🐸', '🐱', '🦊', '🐰', '🐧', '🦖', '🐙', '🦋', '🐶']

interface Props {
  profiles: Profile[]
  onPick: (profile: Profile) => void
  onCreate: (profile: Profile) => void
}

export function ProfilePicker({ profiles, onPick, onCreate }: Props) {
  const [creating, setCreating] = useState(profiles.length === 0)
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState(AVATARS[0])

  const create = () => {
    const trimmed = name.trim()
    if (!trimmed) return
    onCreate(createProfile(trimmed, avatar))
  }

  return (
    <div className="screen center-screen">
      <div className="logo-block">
        <Logo size={104} />
        <h1 className="app-title">PianoTutor</h1>
        <p className="muted">Learn piano. Free forever. 💛</p>
      </div>

      {!creating ? (
        <div className="profile-list">
          <h2>Who's playing?</h2>
          <div className="profile-grid">
            {profiles.map((p) => (
              <button key={p.id} className="profile-card" onClick={() => onPick(p)} data-testid={`profile-${p.name}`}>
                <span className="profile-avatar">{p.avatar}</span>
                <span className="profile-name">{p.name}</span>
              </button>
            ))}
            <button className="profile-card new" onClick={() => setCreating(true)} data-testid="new-profile">
              <span className="profile-avatar">＋</span>
              <span className="profile-name">New player</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="profile-create">
          <h2>Pick your animal!</h2>
          <div className="avatar-grid">
            {AVATARS.map((a) => (
              <button
                key={a}
                className={`avatar-btn ${a === avatar ? 'selected' : ''}`}
                onClick={() => setAvatar(a)}
                aria-label={`avatar ${a}`}
              >
                {a}
              </button>
            ))}
          </div>
          <input
            className="name-input"
            placeholder="Your name"
            value={name}
            maxLength={16}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && create()}
            data-testid="name-input"
          />
          <div className="overlay-buttons">
            {profiles.length > 0 && (
              <button className="btn big" onClick={() => setCreating(false)}>
                Back
              </button>
            )}
            <button className="btn big primary" onClick={create} disabled={!name.trim()} data-testid="create-profile">
              Let's play! 🎵
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
