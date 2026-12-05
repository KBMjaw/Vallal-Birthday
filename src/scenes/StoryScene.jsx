import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import GoldParticles from '../components/GoldParticles.jsx'
import { Rings, FamilyStars, Emblem, VALUES } from '../components/StoryVisuals.jsx'
import useLatest from '../lib/useLatest.js'

function Photo({ src, alt }) {
  return (
    <div className="relative aspect-[4/5] w-full">
      <div className="absolute -inset-6 rounded-[2.5rem] bg-gold/15 blur-2xl" />
      <div className="relative h-full w-full overflow-hidden rounded-[2rem] border border-gold/45">
        <motion.img
          src={src}
          alt={alt}
          className="h-full w-full object-cover"
          initial={{ scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: 4, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}

const Tag = ({ children }) => (
  <p className="mt-3 font-sans text-[10px] tracking-[0.2em] text-warm/40 uppercase">{children}</p>
)

function buildSlides(ai, familyPhotos) {
  const wedding = familyPhotos?.wedding
  const groom = ai?.groom
  return [
    {
      key: 'marriage',
      ms: 3000,
      tone: 'bg-[radial-gradient(ellipse_at_50%_35%,#2a2236_0%,#0b1530_45%,#05060b_80%)]',
      kicker: 'A beautiful new chapter',
      year: '≈ 2018',
      title: 'A beautiful new chapter began with Mathi.',
      visual: wedding ? (
        <Photo src={wedding} alt="Karthik and Mathi's wedding" />
      ) : groom ? (
        <Photo src={groom} alt="AI-imagined wedding-day portrait" />
      ) : (
        <Rings />
      ),
      tag: wedding ? 'Approximate year' : groom ? 'AI-imagined from your photo · approximate year' : 'Approximate year',
    },
    {
      key: 'family',
      ms: 3000,
      tone: 'bg-[radial-gradient(ellipse_at_50%_35%,#1f2a4f_0%,#05060b_72%)]',
      kicker: 'Family',
      year: 'Nandhana Sri',
      title: 'Life became even more beautiful with the arrival of Nandhana Sri.',
      visual: familyPhotos?.family ? <Photo src={familyPhotos.family} alt="Karthik, Mathi and Nandhana Sri" /> : <FamilyStars />,
      tag: 'Nandhana Sri · about 7 years old',
    },
    {
      key: 'work',
      ms: 2500,
      tone: 'bg-[radial-gradient(ellipse_at_50%_40%,#2a1a0c_0%,#0b0f1f_45%,#05060b_75%)]',
      kicker: 'Professional journey',
      year: 'Sri Vallal Agency',
      title: 'Branch MD',
      visual: <Emblem />,
    },
    {
      key: 'heart',
      ms: 3000,
      tone: 'bg-[radial-gradient(ellipse_at_50%_30%,#1c2648_0%,#05060b_70%)]',
      personality: true,
    },
  ]
}

export default function StoryScene({ ai, familyPhotos, onDone }) {
  const done = useLatest(onDone)
  const [i, setI] = useState(0)
  const slides = buildSlides(ai, familyPhotos)
  const slide = slides[i]

  useEffect(() => {
    const id = setTimeout(() => {
      if (i + 1 < slides.length) setI(i + 1)
      else done.current()
    }, slide.ms)
    return () => clearTimeout(id)
  }, [i, slide.ms, slides.length, done])

  const next = () => (i + 1 < slides.length ? setI(i + 1) : done.current())

  return (
    <div className="grain relative h-full w-full overflow-hidden" onClick={next}>
      <AnimatePresence>
        <motion.div
          key={slide.key + '-bg'}
          className={`absolute inset-0 ${slide.tone}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        />
      </AnimatePresence>
      <div className="drift pointer-events-none absolute -left-1/4 top-1/4 h-[70vmin] w-[70vmin] rounded-full bg-gold/[0.07] blur-3xl" />
      <GoldParticles density={45} />

      <AnimatePresence mode="wait">
        <motion.div
          key={slide.key}
          className="relative z-10 flex h-full w-full items-center justify-center px-6"
          initial={{ opacity: 0, y: 24, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -16, filter: 'blur(10px)' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          {slide.personality ? (
            <div className="w-full max-w-4xl text-center">
              <p className="font-sans text-[11px] tracking-[0.35em] text-gold/80 uppercase">The man he is</p>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {VALUES.map((v, k) => (
                  <motion.div
                    key={v.title}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + k * 0.15, duration: 0.6 }}
                    className="rounded-3xl border border-gold/25 bg-white/[0.03] px-3 py-5"
                  >
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#e2c27d" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" className="mx-auto">
                      {v.icon}
                    </svg>
                    <p className="mt-3 font-serif text-lg leading-tight text-warm sm:text-xl">{v.title}</p>
                  </motion.div>
                ))}
              </div>
              <motion.p
                className="gold-text glow-gold mt-10 font-serif text-6xl font-medium italic sm:text-8xl"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.9, duration: 0.8 }}
              >
                “Vanakam nga!”
              </motion.p>
            </div>
          ) : (
            <div className="flex w-full max-w-5xl flex-col items-center gap-6 md:flex-row md:gap-14">
              <div className="w-[min(62vw,300px)] shrink-0 md:w-[320px]">{slide.visual}</div>
              <div className="flex flex-col items-center text-center md:items-start md:text-left">
                <p className="font-sans text-[11px] tracking-[0.35em] text-gold/80 uppercase">{slide.kicker}</p>
                <p className="gold-text mt-2 font-serif text-4xl font-medium sm:text-6xl">{slide.year}</p>
                <h2 className="mt-2 max-w-md font-serif text-2xl leading-snug text-warm sm:text-4xl">{slide.title}</h2>
                {slide.tag && <Tag>{slide.tag}</Tag>}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* progress */}
      <div className="absolute inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-20 flex justify-center gap-2">
        {slides.map((s, k) => (
          <span key={s.key} className={`h-1 rounded-full transition-all duration-500 ${k === i ? 'w-8 bg-gold' : 'w-3 bg-white/20'}`} />
        ))}
      </div>
    </div>
  )
}
