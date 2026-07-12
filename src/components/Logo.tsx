interface Props {
  /** Pixel size of the square badge */
  size?: number
}

/**
 * The PianoTutor logo: a friendly rounded badge with piano keys and a
 * music note, drawn as inline SVG so it stays crisp at any size and needs
 * no image assets (keeps the app self-contained and offline-friendly).
 */
export function Logo({ size = 96 }: Props) {
  return (
    <svg
      className="logo-mark"
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      role="img"
      aria-label="PianoTutor logo"
    >
      <defs>
        <linearGradient id="pt-badge" x1="0" y1="0" x2="96" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8f7bff" />
          <stop offset="0.55" stopColor="#6c5ce7" />
          <stop offset="1" stopColor="#4f3ff0" />
        </linearGradient>
        <linearGradient id="pt-note" x1="52" y1="16" x2="78" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="1" stopColor="#ffb43d" />
        </linearGradient>
        <filter id="pt-shadow" x="-20%" y="-10%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#1a1440" floodOpacity="0.45" />
        </filter>
      </defs>

      {/* Rounded badge */}
      <rect x="4" y="4" width="88" height="88" rx="24" fill="url(#pt-badge)" filter="url(#pt-shadow)" />
      {/* Soft top highlight */}
      <rect x="4" y="4" width="88" height="44" rx="24" fill="#ffffff" opacity="0.08" />

      {/* Piano keyboard along the bottom */}
      <g>
        <rect x="16" y="52" width="64" height="30" rx="7" fill="#f6f5ff" />
        {/* white-key dividers */}
        <g stroke="#c9c4e6" strokeWidth="1.6">
          <line x1="28.8" y1="55" x2="28.8" y2="79" />
          <line x1="41.6" y1="55" x2="41.6" y2="79" />
          <line x1="54.4" y1="55" x2="54.4" y2="79" />
          <line x1="67.2" y1="55" x2="67.2" y2="79" />
        </g>
        {/* black keys */}
        <g fill="#2b2350">
          <rect x="25" y="52" width="7.5" height="17" rx="2.4" />
          <rect x="37.8" y="52" width="7.5" height="17" rx="2.4" />
          <rect x="50.6" y="52" width="7.5" height="17" rx="2.4" />
          <rect x="63.4" y="52" width="7.5" height="17" rx="2.4" />
        </g>
      </g>

      {/* Bouncing music note above the keys */}
      <g className="logo-note" fill="url(#pt-note)">
        <circle cx="52" cy="42" r="8.4" />
        <rect x="58.4" y="16" width="4.6" height="27" rx="2.3" />
        <path d="M58.4 16c6 1 10.6 3.4 12.6 7.2 0.7 1.3-1 2.4-2 1.4-2.4-2.3-6-3.7-10.6-4.2z" />
      </g>
    </svg>
  )
}
