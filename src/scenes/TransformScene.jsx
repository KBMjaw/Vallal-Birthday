import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, animate, motion } from 'framer-motion'
import GoldParticles from '../components/GoldParticles.jsx'
import IllustratedFace from '../components/IllustratedFace.jsx'
import { GhostButton } from '../components/Controls.jsx'
import { preloadImages } from '../lib/ageApi.js'
import useLatest from '../lib/useLatest.js'

const BIRTH_YEAR = 1992
const STAGES = [
  { age: 0, title: 'Newborn' },
  { age: 1, title: 'Little one' },
  { age: 3, title: 'Toddler' },
  { age: 6, title: 'Young child' },
  { age: 10, title: 'School days' },
  { age: 15, title: 'Teenager' },
  { age: 21, title: 'Young adult' },
]
const stageFor = (age) => [...STAGES].reverse().find((s) => Math.floor(age + 0.001) >= s.age) || STAGES[0]
const yearFor = (age) => BIRTH_YEAR + Math.floor(age + 0.001)
const FRAME_MS = 2700

function Waiting({ progress, onSkip }) {
  const [canSkip, setCanSkip] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setCanSkip(true), 20000)
    return () => clearTimeout(id)
  }, [])
  return (
    <motion.div key="wait" className="flex flex-col items-center text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="relative h-40 w-40">
        <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0 h-full w-full">
          <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(226,194,125,.15)" strokeWidth="1" />
          <circle cx="50" cy="50" r="46" fill="none" stroke="#e2c27d" strokeWidth="1.2" strokeDasharray="40 250" strokeLinecap="round" />
        </svg>
        <motion.div
          className="absolute inset-6 rounded-full bg-gold/10 blur-xl"
          animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
        <div className="absolute inset-0 flex items-center justify-center font-serif text-3xl text-gold-soft">∞</div>
      </div>
      <p className="mt-8 font-serif text-2xl text-warm italic sm:text-3xl">Tracing your journey through time…</p>
      <p className="mt-3 font-sans text-xs tracking-[0.25em] text-warm/50 uppercase">
        {progress ? `AI is creating your portraits · ${progress.done} of ${progress.total}` : 'Connecting to the AI studio'}
      </p>
      {canSkip && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={onSkip}
          className="mt-8 font-sans text-xs tracking-[0.2em] text-gold/70 uppercase underline-offset-4 hover:underline"
        >
          Continue with an illustrated journey
        </motion.button>
      )}
    </motion.div>
  )
}

function Frame({ children, k }) {
  return (
    <motion.div
      key={k}
      className="absolute inset-0"
      initial={{ opacity: 0, scale: 1.05, filter: 'blur(12px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', transition: { duration: 1.6, ease: [0.22, 1, 0.36, 1] } }}
      exit={{ opacity: 0, scale: 0.98, filter: 'blur(12px)', transition: { duration: 1.4 } }}
    >
      {children}
    </motion.div>
  )
}

export default function TransformScene({ photo, ai, onSkipWait, onDone }) {
  const done = useLatest(onDone)
  const ready = ai.status === 'done'
  const mode = ready ? ai.result?.mode : null
  const aiFrames = useMemo(
    () => (mode === 'ai' ? [...ai.result.frames].sort((a, b) => a.age - b.age) : []),
    [mode, ai.result],
  )
  const [loaded, setLoaded] = useState(false)
  const [index, setIndex] = useState(0) // AI mode frame index
  const [age, setAge] = useState(0) // illustrated mode age
  const [present, setPresent] = useState(false)
  const [showNext, setShowNext] = useState(false)

  // Preload AI images before playing
  useEffect(() => {
    if (!ready) return
    if (mode !== 'ai') return setLoaded(true)
    let alive = true
    preloadImages([...aiFrames.map((f) => f.src), photo.display]).then(() => alive && setLoaded(true))
    return () => {
      alive = false
    }
  }, [ready, mode, aiFrames, photo])

  // Play the transformation
  useEffect(() => {
    if (!loaded) return
    if (mode === 'ai') {
      let i = 0
      const id = setInterval(() => {
        i++
        if (i < aiFrames.length) setIndex(i)
        else {
          clearInterval(id)
          setPresent(true)
        }
      }, FRAME_MS)
      return () => clearInterval(id)
    }
    const controls = animate(0, 21, {
      duration: 16,
      ease: [0.45, 0, 0.55, 1],
      onUpdate: setAge,
      onComplete: () => setTimeout(() => setPresent(true), 900),
    })
    return () => controls.stop()
  }, [loaded, mode, aiFrames])

  useEffect(() => {
    if (!present) return
    const a = setTimeout(() => setShowNext(true), 4200)
    const b = setTimeout(() => done.current(), 11000)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [present, done])

  const current = mode === 'ai' ? aiFrames[index] : null
  const label = present
    ? { title: 'Today', meta: 'Age 34 · 2026' }
    : mode === 'ai' && current
      ? { title: stageFor(current.age).title, meta: `Age ${current.age} · ${yearFor(current.age)}` }
      : { title: stageFor(age).title, meta: age < 1 ? '1992' : `Age ${Math.floor(age + 0.001)} · ${yearFor(age)}` }

  return (
    <div className="grain relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-6">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,#111d3d_0%,#05060b_70%)]" />
      <GoldParticles density={45} />

      <AnimatePresence mode="wait">
        {!loaded ? (
          <Waiting key="wait" progress={ai.progress} onSkip={onSkipWait} />
        ) : (
          <motion.div key="play" className="relative z-10 flex w-full flex-col items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <motion.p
              className="mb-6 font-sans text-[11px] tracking-[0.35em] text-gold/80 uppercase"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              {present ? 'Back to the present' : 'Watch the years unfold'}
            </motion.p>

            <div className="relative aspect-[4/5] w-[min(74vw,340px)]">
              <div className="absolute -inset-8 rounded-[3rem] bg-gold/10 blur-3xl" />
              <div className="relative h-full w-full overflow-hidden rounded-[2rem] border border-gold/40 bg-black/40 shadow-[0_0_80px_rgba(226,194,125,.18)]">
                <AnimatePresence>
                  {present ? (
                    <Frame key="present" k="present">
                      <img src={photo.display} alt="Mr. Karthik today" className="h-full w-full object-cover" />
                    </Frame>
                  ) : mode === 'ai' && current ? (
                    <Frame key={`ai-${current.age}`} k={`ai-${current.age}`}>
                      <img src={current.src} alt={`AI-generated portrait at age ${current.age}`} className="h-full w-full object-cover" />
                    </Frame>
                  ) : (
                    <Frame key="illustrated" k="illustrated">
                      <div className="flex h-full w-full items-center justify-center p-4">
                        <IllustratedFace age={age} className="h-full w-full" />
                      </div>
                    </Frame>
                  )}
                </AnimatePresence>
                {present && (
                  <motion.div
                    className="pointer-events-none absolute inset-0 rounded-[2rem] ring-1 ring-gold/70"
                    initial={{ boxShadow: 'inset 0 0 0px rgba(226,194,125,0)' }}
                    animate={{ boxShadow: 'inset 0 0 60px rgba(226,194,125,.35)' }}
                    transition={{ duration: 2 }}
                  />
                )}
              </div>
            </div>

            <div className="mt-7 h-20 text-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={label.title}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.7 }}
                >
                  <p className="gold-text font-serif text-3xl font-medium sm:text-4xl">{label.title}</p>
                  <p className="mt-1 font-sans text-xs tracking-[0.3em] text-warm/60 uppercase">{label.meta}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {present && (
                <motion.p
                  className="mt-2 font-serif text-xl text-warm/85 italic sm:text-2xl"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2, duration: 1.5 }}
                >
                  …and here you are.
                </motion.p>
              )}
            </AnimatePresence>
            <div className="mt-6 h-12">
              {showNext && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <GhostButton onClick={() => done.current()}>Relive the journey</GhostButton>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {loaded && (
        <p className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] z-10 px-6 text-center font-sans text-[10px] tracking-[0.2em] text-warm/40 uppercase">
          {mode === 'ai'
            ? '✦ AI age-progression generated from your photo'
            : 'Artistic illustration of the years · not an AI transformation'}
        </p>
      )}
    </div>
  )
}
