import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import GoldParticles from '../components/GoldParticles.jsx'
import Fireworks from '../components/Fireworks.jsx'
import { GhostButton } from '../components/Controls.jsx'
import { sound } from '../lib/audio.js'

const up = (delay = 0, dur = 1.6) => ({
  initial: { opacity: 0, y: 24, filter: 'blur(10px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: dur, delay, ease: [0.22, 1, 0.36, 1] } },
})

export default function FinaleScene({ photo, onReplay }) {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const ids = [
      setTimeout(() => setStep(1), 900),
      setTimeout(() => setStep(2), 5200),
      setTimeout(() => {
        setStep(3)
        sound.boom()
        sound.setLevel(0.85)
      }, 10500),
    ]
    return () => ids.forEach(clearTimeout)
  }, [])

  const celebrating = step >= 3

  return (
    <div className="grain relative h-full w-full overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,#1b2140_0%,#0b1530_35%,#05060b_75%)]" />
      <motion.div
        className="absolute left-1/2 top-[30%] h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/15 blur-[100px]"
        animate={{ opacity: celebrating ? [0.6, 1, 0.6] : 0.5 }}
        transition={{ duration: 5, repeat: Infinity }}
      />
      <GoldParticles density={celebrating ? 110 : 60} warm rise={celebrating ? 0.2 : 0.1} />
      {celebrating && <Fireworks />}

      <div className="no-scrollbar relative z-10 h-full overflow-y-auto">
        <div className="flex min-h-full flex-col items-center justify-center px-6 py-16 text-center">
          {/* Portrait with golden cinematic glow */}
          <motion.div
            className="relative"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: celebrating ? 0.78 : 1 }}
            transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="spin-slow absolute -inset-3 rounded-full bg-[conic-gradient(from_0deg,#e2c27d,transparent_30%,#f3dfb0_50%,transparent_70%,#e2c27d)] opacity-80 blur-[2px]" />
            <div className="absolute -inset-10 rounded-full bg-gold/25 blur-3xl" />
            <div className="relative h-52 w-52 overflow-hidden rounded-full border-2 border-gold/70 sm:h-64 sm:w-64">
              <img src={photo?.display} alt="Mr. Karthik" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,transparent_55%,rgba(226,194,125,.25)_100%)]" />
            </div>
          </motion.div>

          <div className="mt-10 min-h-[7rem]">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.p key="s1" {...up()} exit={{ opacity: 0, filter: 'blur(8px)' }} className="font-serif text-3xl text-warm italic sm:text-5xl">
                  Look how far you have come…
                </motion.p>
              )}
              {step === 2 && (
                <motion.p key="s2" {...up()} exit={{ opacity: 0, filter: 'blur(8px)' }} className="max-w-3xl font-serif text-3xl leading-snug text-warm sm:text-5xl">
                  <span className="gold-text font-medium">34 Years</span> of Memories, Love, Growth &amp; Happiness.
                </motion.p>
              )}
              {celebrating && (
                <motion.div key="s3" className="flex flex-col items-center">
                  <motion.p
                    {...up(0.2, 2)}
                    className="gold-text glow-gold font-tamil text-[1.65rem] leading-[1.7] font-bold sm:text-6xl sm:leading-[1.5]"
                  >
                    இனிய பிறந்தநாள் வாழ்த்துகள்!
                  </motion.p>
                  <motion.p {...up(1.2, 2)} className="mt-3 font-tamil text-xl leading-relaxed font-medium text-warm sm:text-3xl">
                    எங்கள் அன்பு கார்த்திக் மாமாவிற்கு!
                  </motion.p>
                  <motion.div {...up(2.2)} className="hairline my-8 w-48" />
                  <motion.p {...up(2.6, 2)} className="font-serif text-2xl text-warm italic sm:text-4xl">
                    Wish You Many More Happy Returns of the Day!
                  </motion.p>
                  <motion.p {...up(4.2, 2)} className="mt-10 font-sans text-xs tracking-[0.3em] text-gold-soft uppercase sm:text-sm">
                    Keep Smiling. Keep Spreading Happiness.
                  </motion.p>
                  <motion.p {...up(5.2, 2)} className="mt-4 font-serif text-2xl text-warm sm:text-3xl">
                    With Lots of Love <span className="inline-block animate-pulse">❤️</span>
                  </motion.p>
                  <motion.div {...up(7)} className="mt-12">
                    <GhostButton onClick={onReplay}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                        <path d="M3 3v5h5" />
                      </svg>
                      Replay the journey
                    </GhostButton>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
