import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import GoldParticles from '../components/GoldParticles.jsx'
import Fireworks from '../components/Fireworks.jsx'
import { GhostButton } from '../components/Controls.jsx'
import { sound } from '../lib/audio.js'

const WISH_LINE_1 = 'இனிய பிறந்தநாள் வாழ்த்துக்கள்'
const WISH_LINE_2 = 'கார்த்தி மாமா'
export const WISH = `${WISH_LINE_1} ${WISH_LINE_2}`

// Split Tamil text into visible letters (graphemes) so vowel signs stay attached.
function graphemes(text) {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    return [...new Intl.Segmenter('ta', { granularity: 'grapheme' }).segment(text)].map((s) => s.segment)
  }
  return Array.from(text)
}

const up = (delay = 0, dur = 0.9) => ({
  initial: { opacity: 0, y: 18, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: dur, delay, ease: [0.22, 1, 0.36, 1] } },
})

function Spelled({ text, count, className }) {
  const g = useMemo(() => graphemes(text), [text])
  return (
    <span className={className}>
      {g.slice(0, count).map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block whitespace-pre"
          initial={{ opacity: 0, y: 10, scale: 1.4, filter: 'blur(6px) brightness(2)' }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px) brightness(1)' }}
          transition={{ duration: 0.45 }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  )
}

export default function FinaleScene({ photo, onReplay }) {
  const l1 = useMemo(() => graphemes(WISH_LINE_1), [])
  const l2 = useMemo(() => graphemes(WISH_LINE_2), [])
  const total = l1.length + l2.length
  const [n, setN] = useState(0)

  useEffect(() => {
    sound.boom()
    sound.setLevel(0.85)
    const speakId = setTimeout(() => sound.speak(WISH), 500)
    let k = 0
    let tick
    const start = setTimeout(() => {
      tick = setInterval(() => {
        k++
        setN(k)
        if (k >= total) clearInterval(tick)
      }, 75)
    }, 450)
    return () => {
      clearTimeout(speakId)
      clearTimeout(start)
      clearInterval(tick)
      window.speechSynthesis?.cancel()
    }
  }, [total])

  const typed = n >= total

  return (
    <div className="grain relative h-full w-full overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,#1b2140_0%,#0b1530_35%,#05060b_75%)]" />
      <motion.div
        className="absolute left-1/2 top-[30%] h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/15 blur-[100px]"
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 5, repeat: Infinity }}
      />
      <GoldParticles density={110} warm rise={0.2} />
      <Fireworks />

      <div className="no-scrollbar relative z-10 h-full overflow-y-auto">
        <div className="flex min-h-full flex-col items-center justify-center px-5 py-14 text-center">
          <motion.div
            className="relative"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="spin-slow absolute -inset-3 rounded-full bg-[conic-gradient(from_0deg,#e2c27d,transparent_30%,#f3dfb0_50%,transparent_70%,#e2c27d)] opacity-80 blur-[2px]" />
            <div className="absolute -inset-10 rounded-full bg-gold/25 blur-3xl" />
            <div className="relative h-40 w-40 overflow-hidden rounded-full border-2 border-gold/70 sm:h-52 sm:w-52">
              <img src={photo?.display} alt="Mr. Karthik" className="h-full w-full object-cover" />
            </div>
          </motion.div>

          {/* The main wish, spelled out letter by letter */}
          <h1 className="mt-9 font-tamil leading-[1.65]" aria-label={WISH}>
            <Spelled
              text={WISH_LINE_1}
              count={Math.min(n, l1.length)}
              className="gold-text glow-gold block text-[1.7rem] font-bold sm:text-5xl"
            />
            <Spelled
              text={WISH_LINE_2}
              count={Math.max(0, n - l1.length)}
              className="block text-[2.3rem] font-bold text-warm drop-shadow-[0_0_24px_rgba(226,194,125,.55)] sm:text-6xl"
            />
          </h1>

          {typed && (
            <>
              <motion.div {...up(0.1)} className="hairline my-6 w-48" />
              <motion.p {...up(0.2)} className="font-serif text-2xl text-warm italic sm:text-4xl">
                Wish You Many More Happy Returns of the Day!
              </motion.p>
              <motion.p {...up(0.8)} className="mt-3 font-serif text-lg text-warm/75 sm:text-2xl">
                34 Years of Memories, Love, Growth &amp; Happiness.
              </motion.p>
              <motion.p {...up(1.4)} className="mt-6 font-sans text-xs tracking-[0.3em] text-gold-soft uppercase sm:text-sm">
                Keep Smiling. Keep Spreading Happiness.
              </motion.p>
              <motion.p {...up(1.9)} className="mt-3 font-serif text-2xl text-warm sm:text-3xl">
                With Lots of Love <span className="inline-block animate-pulse">❤️</span>
              </motion.p>
              <motion.div {...up(3)} className="mt-9" onClick={(e) => e.stopPropagation()}>
                <GhostButton onClick={onReplay}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                  Replay
                </GhostButton>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
