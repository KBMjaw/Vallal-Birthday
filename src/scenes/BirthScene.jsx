import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import GoldParticles from '../components/GoldParticles.jsx'
import IllustratedFace from '../components/IllustratedFace.jsx'
import useLatest from '../lib/useLatest.js'

export default function BirthScene({ onDone }) {
  const [step, setStep] = useState(0)
  const done = useLatest(onDone)

  useEffect(() => {
    const ids = [
      setTimeout(() => setStep(1), 1800),
      setTimeout(() => setStep(2), 4200),
      setTimeout(() => done.current(), 12500),
    ]
    return () => ids.forEach(clearTimeout)
  }, [done])

  return (
    <div className="grain relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-6">
      {/* warm dawn light after the cosmic birth */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,#2a2238_0%,#0b1530_45%,#05060b_85%)]" />
      <motion.div
        className="drift absolute left-1/2 top-[22%] h-[60vmin] w-[60vmin] -translate-x-1/2 rounded-full bg-[#f3dfb0]/10 blur-3xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 4 }}
      />
      <GoldParticles density={50} warm rise={0.06} />

      <motion.div
        className="relative z-10 w-[min(68vw,320px)] sm:w-[340px]"
        initial={{ opacity: 0, scale: 0.85, filter: 'blur(14px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 3.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
          <IllustratedFace age={0} className="h-auto w-full" />
        </motion.div>
      </motion.div>

      <div className="relative z-10 mt-2 text-center">
        <AnimatePresence>
          {step >= 1 && (
            <motion.p
              key="date"
              className="gold-text glow-gold font-serif text-4xl font-medium tracking-wide sm:text-6xl"
              initial={{ opacity: 0, y: 12, letterSpacing: '0.3em' }}
              animate={{ opacity: 1, y: 0, letterSpacing: '0.04em' }}
              transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
            >
              December 5, 1992
            </motion.p>
          )}
          {step >= 2 && (
            <motion.p
              key="line"
              className="mt-4 font-serif text-xl text-warm/85 italic sm:text-2xl"
              initial={{ opacity: 0, filter: 'blur(6px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              transition={{ duration: 2 }}
            >
              The beginning of a beautiful journey…
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <p className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-10 font-sans text-[10px] tracking-[0.25em] text-warm/30 uppercase">
        Illustration
      </p>
    </div>
  )
}
