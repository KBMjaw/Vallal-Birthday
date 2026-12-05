import { lazy, Suspense, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { sound } from '../lib/audio.js'
import useLatest from '../lib/useLatest.js'

const Cosmos = lazy(() => import('../components/Cosmos.jsx'))

// Timeline (ms) of the opening sequence
const T = { photo: 300, q1: 2200, q2: 7600, cosmos: 13000, converge: 20500, bang: 24000, done: 29500 }

const line = {
  initial: { opacity: 0, y: 14, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 1.8, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -10, filter: 'blur(8px)', transition: { duration: 1.2 } },
}

export default function IntroScene({ photo, onDone }) {
  const [t, setT] = useState('dark')
  const done = useLatest(onDone)

  useEffect(() => {
    const ids = [
      setTimeout(() => setT('photo'), T.photo),
      setTimeout(() => setT('q1'), T.q1),
      setTimeout(() => setT('q2'), T.q2),
      setTimeout(() => {
        setT('cosmos')
        sound.swell(6)
      }, T.cosmos),
      setTimeout(() => {
        setT('converge')
        sound.swell(3.4)
      }, T.converge),
      setTimeout(() => {
        setT('bang')
        sound.boom()
      }, T.bang),
      setTimeout(() => done.current(), T.done),
    ]
    return () => ids.forEach(clearTimeout)
  }, [done])

  const order = ['dark', 'photo', 'q1', 'q2', 'cosmos', 'converge', 'bang']
  const at = (s) => order.indexOf(t) >= order.indexOf(s)
  const phase = t === 'cosmos' ? 'stars' : t === 'converge' ? 'converge' : t === 'bang' ? 'bang' : 'void'
  const showPhoto = at('photo') && !at('cosmos')

  return (
    <div className="letterbox relative h-full w-full overflow-hidden bg-black">
      <Suspense fallback={null}>
        <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: at('cosmos') ? 1 : 0 }} transition={{ duration: 2 }}>
          <Cosmos phase={phase} />
        </motion.div>
      </Suspense>

      {/* Photo — the reference for the whole journey */}
      <AnimatePresence>
        {showPhoto && (
          <motion.div
            key="photo"
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1, transition: { duration: 3, ease: [0.22, 1, 0.36, 1] } }}
            exit={{ opacity: 0, scale: 0.05, filter: 'brightness(4) blur(6px)', transition: { duration: 2.6, ease: [0.7, 0, 0.84, 0] } }}
          >
            <div className="relative -mt-[18vh] sm:-mt-[14vh]">
              <div className="absolute -inset-6 rounded-full bg-gold/20 blur-3xl" />
              <div className="relative h-44 w-44 overflow-hidden rounded-full border border-gold/60 shadow-[0_0_60px_rgba(226,194,125,.35)] sm:h-56 sm:w-56">
                <img src={photo?.display} alt="" className="h-full w-full object-cover" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Questions */}
      <div className="absolute inset-x-0 bottom-[16vh] flex justify-center px-6 text-center sm:bottom-[20vh]">
        <AnimatePresence mode="wait">
          {t === 'q1' && (
            <motion.p key="q1" {...line} className="max-w-2xl font-serif text-2xl leading-snug text-warm sm:text-4xl">
              <span className="gold-text">Mr. Karthik…</span>
              <br />
              <span className="italic text-warm/90">Have you ever wondered how your journey began?</span>
            </motion.p>
          )}
          {t === 'q2' && (
            <motion.p key="q2" {...line} className="max-w-2xl font-serif text-2xl leading-snug text-warm italic sm:text-4xl">
              Do you know how you came into this world?
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Big bang flash */}
      <AnimatePresence>
        {t === 'bang' && (
          <motion.div
            key="flash"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,#fffaf0_0%,#f3dfb0_35%,rgba(226,194,125,0)_75%)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.85, 0], transition: { duration: 3.2, times: [0, 0.06, 0.25, 1] } }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>

      <div className="vignette pointer-events-none absolute inset-0" />
    </div>
  )
}
