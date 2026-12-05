import { useEffect, useState } from 'react'
import { sound } from '../lib/audio.js'

export function SoundToggle() {
  const [muted, setMuted] = useState(sound.muted)
  useEffect(() => sound.subscribe(setMuted), [])
  return (
    <button
      onClick={() => sound.toggle()}
      aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
      className="fixed right-4 top-4 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 bg-black/40 text-gold backdrop-blur-md transition hover:border-gold/70 hover:bg-black/60 sm:right-6 sm:top-6"
      style={{ top: 'max(1rem, env(safe-area-inset-top))' }}
    >
      {muted ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M11 5 6 9H3v6h3l5 4V5Z" />
          <path d="m22 9-6 6M16 9l6 6" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M11 5 6 9H3v6h3l5 4V5Z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
        </svg>
      )}
    </button>
  )
}

export function GhostButton({ children, className = '', ...props }) {
  return (
    <button
      {...props}
      className={`group relative inline-flex items-center justify-center gap-2 rounded-full border border-gold/50 bg-gold/5 px-8 py-3.5 font-sans text-[13px] font-medium uppercase tracking-[0.28em] text-gold-soft backdrop-blur-sm transition duration-500 hover:border-gold hover:bg-gold/15 hover:shadow-[0_0_40px_rgba(226,194,125,.25)] disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  )
}
