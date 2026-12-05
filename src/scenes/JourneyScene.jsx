import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useScroll, useSpring } from 'framer-motion'
import GoldParticles from '../components/GoldParticles.jsx'
import IllustratedFace from '../components/IllustratedFace.jsx'
import { GhostButton } from '../components/Controls.jsx'
import useLatest from '../lib/useLatest.js'
import { LOGO_SRC } from '../lib/brand.js'

const reveal = {
  hidden: { opacity: 0, y: 40, filter: 'blur(10px)' },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 1.4, delay: i * 0.18, ease: [0.22, 1, 0.36, 1] },
  }),
}

function Approx({ children }) {
  return (
    <span className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/5 px-3 py-1 font-sans text-[10px] tracking-[0.2em] text-gold/80 uppercase">
      <span className="text-gold">≈</span> {children}
    </span>
  )
}

function Section({ tone, kicker, year, title, text, visual, note, children, flip }) {
  const ref = useRef(null)
  return (
    <section ref={ref} className="relative flex min-h-[100svh] snap-start items-center overflow-hidden px-6 py-24">
      <div className={`absolute inset-0 ${tone}`} />
      <div className="drift pointer-events-none absolute -left-1/4 top-1/4 h-[70vmin] w-[70vmin] rounded-full bg-gold/[0.07] blur-3xl" />
      <div className="drift pointer-events-none absolute -right-1/4 bottom-0 h-[60vmin] w-[60vmin] rounded-full bg-[#3b5bb5]/[0.12] blur-3xl [animation-delay:-8s]" />

      <motion.div
        className={`relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center gap-10 md:gap-16 ${flip ? 'md:flex-row-reverse' : 'md:flex-row'}`}
        initial="hidden"
        whileInView="show"
        viewport={{ once: false, amount: 0.35 }}
      >
        {visual && (
          <motion.div variants={reveal} custom={0} className="w-[min(70vw,320px)] shrink-0">
            {visual}
          </motion.div>
        )}
        <div className={`flex flex-col items-center text-center ${visual ? 'md:items-start md:text-left' : ''}`}>
          {kicker && (
            <motion.p variants={reveal} custom={1} className="font-sans text-[11px] tracking-[0.35em] text-gold/80 uppercase">
              {kicker}
            </motion.p>
          )}
          {year && (
            <motion.p variants={reveal} custom={1.5} className="gold-text mt-3 font-serif text-5xl font-medium sm:text-6xl">
              {year}
            </motion.p>
          )}
          {title && (
            <motion.h2 variants={reveal} custom={2} className="mt-3 font-serif text-3xl leading-tight text-warm sm:text-5xl">
              {title}
            </motion.h2>
          )}
          {text && (
            <motion.p variants={reveal} custom={3} className="mt-5 max-w-md font-serif text-xl leading-relaxed text-warm/80 italic sm:text-2xl">
              {text}
            </motion.p>
          )}
          {note && (
            <motion.div variants={reveal} custom={4}>
              {note}
            </motion.div>
          )}
          {children}
        </div>
      </motion.div>
    </section>
  )
}

function PortraitCard({ src, age, alt }) {
  return (
    <div className="relative aspect-[4/5] w-full">
      <div className="absolute -inset-6 rounded-[2.5rem] bg-gold/10 blur-2xl" />
      <div className="relative h-full w-full overflow-hidden rounded-[2rem] border border-gold/35 bg-black/30">
        {src ? (
          <img src={src} alt={alt} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-4">
            <IllustratedFace age={age} className="h-full w-full" />
          </div>
        )}
      </div>
    </div>
  )
}

function Rings() {
  const draw = {
    hidden: { pathLength: 0, opacity: 0 },
    show: (i) => ({ pathLength: 1, opacity: 1, transition: { duration: 2.4, delay: 0.3 + i * 0.5, ease: 'easeInOut' } }),
  }
  return (
    <motion.svg viewBox="0 0 300 300" className="h-auto w-full" initial="hidden" whileInView="show" viewport={{ amount: 0.4 }}>
      <defs>
        <filter id="rg" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g fill="none" stroke="#e2c27d" strokeWidth="5" filter="url(#rg)">
        <motion.circle cx="118" cy="160" r="64" variants={draw} custom={0} />
        <motion.circle cx="182" cy="160" r="64" variants={draw} custom={1} stroke="#f3dfb0" />
        <motion.path d="M182 96 l-10 -18 h20 z" variants={draw} custom={2} strokeWidth="3" stroke="#fffaf0" />
      </g>
      {[...Array(10)].map((_, i) => (
        <motion.circle
          key={i}
          cx={60 + ((i * 53) % 190)}
          cy={50 + ((i * 37) % 210)}
          r={1.5 + (i % 3)}
          fill="#fff3d6"
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 2.4 + (i % 4), repeat: Infinity, delay: i * 0.4 }}
        />
      ))}
    </motion.svg>
  )
}

function FamilyStars() {
  // Three stars joined in a gentle constellation — symbolic, not a photograph.
  const stars = [
    { x: 85, y: 120, r: 9, label: 'Karthik' },
    { x: 215, y: 120, r: 9, label: 'Mathi' },
    { x: 150, y: 205, r: 7, label: 'Nandhana Sri' },
  ]
  return (
    <motion.svg viewBox="0 0 300 300" className="h-auto w-full" initial="hidden" whileInView="show" viewport={{ amount: 0.4 }}>
      <defs>
        <radialGradient id="star">
          <stop offset="0%" stopColor="#fffaf0" />
          <stop offset="40%" stopColor="#f3dfb0" />
          <stop offset="100%" stopColor="rgba(226,194,125,0)" />
        </radialGradient>
      </defs>
      <motion.path
        d="M85 120 L215 120 L150 205 Z"
        fill="rgba(226,194,125,0.05)"
        stroke="rgba(226,194,125,.55)"
        strokeWidth="1.2"
        variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 2.5, delay: 1.2 } } }}
      />
      {stars.map((s, i) => (
        <g key={s.label}>
          <motion.circle
            cx={s.x}
            cy={s.y}
            r={s.r * 4}
            fill="url(#star)"
            variants={{ hidden: { opacity: 0, scale: 0 }, show: { opacity: 1, scale: 1, transition: { duration: 1.4, delay: i * 0.5 } } }}
            style={{ transformOrigin: `${s.x}px ${s.y}px` }}
          />
          <motion.circle
            cx={s.x}
            cy={s.y}
            r={s.r * 4}
            fill="url(#star)"
            animate={{ opacity: [0.2, 0.7, 0.2] }}
            transition={{ duration: 3 + i, repeat: Infinity }}
          />
          <motion.text
            x={s.x}
            y={s.y + (i === 2 ? 52 : -40)}
            textAnchor="middle"
            className="font-serif"
            fontSize="17"
            fill="#f3dfb0"
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 1.2, delay: 1.8 + i * 0.3 } } }}
          >
            {s.label}
          </motion.text>
        </g>
      ))}
    </motion.svg>
  )
}

function Emblem() {
  return (
    <div className="relative mx-auto aspect-square w-full">
      <svg viewBox="0 0 300 300" className="spin-slow absolute inset-0 h-full w-full">
        <defs>
          <path id="circ" d="M150 150 m-112 0 a112 112 0 1 1 224 0 a112 112 0 1 1 -224 0" />
        </defs>
        <text fontSize="13" letterSpacing="6" fill="rgba(247,170,80,.8)" className="font-sans uppercase">
          <textPath href="#circ">Sri Vallal Agency · Branch MD · Sri Vallal Agency · Branch MD ·</textPath>
        </text>
      </svg>
      <svg viewBox="0 0 300 300" className="absolute inset-0 h-full w-full">
        <circle cx="150" cy="150" r="88" fill="rgba(247,147,30,.06)" stroke="#F7931E" strokeWidth="1.5" />
        <circle cx="150" cy="150" r="80" fill="none" stroke="rgba(247,147,30,.35)" strokeWidth="1" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="absolute h-1/3 w-1/3 rounded-full bg-[#F7931E]/30 blur-2xl" />
        <img src={LOGO_SRC} alt="Sri Vallal Agency logo" className="relative w-[34%] drop-shadow-[0_0_18px_rgba(247,147,30,.55)]" />
      </div>
    </div>
  )
}

const VALUES = [
  {
    title: 'Equality to All',
    icon: (
      <path d="M12 3v18M5 21h14M4 7h16M7 7l-3 7a3 3 0 0 0 6 0L7 7Zm10 0-3 7a3 3 0 0 0 6 0l-3-7Z" />
    ),
  },
  {
    title: 'A Heart Full of Kindness',
    icon: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  },
  {
    title: 'Spreading Happiness',
    icon: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </>
    ),
  },
  {
    title: 'Respect for Everyone',
    icon: <path d="M9 21V11.5L6.5 6a1.5 1.5 0 0 1 2.7-1.3L12 9.5l2.8-4.8A1.5 1.5 0 0 1 17.5 6L15 11.5V21M9 15h6" />,
  },
]

export default function JourneyScene({ photo, ai, onDone }) {
  const scroller = useRef(null)
  const endRef = useRef(null)
  const done = useLatest(onDone)
  const { scrollYProgress } = useScroll({ container: scroller })
  const bar = useSpring(scrollYProgress, { stiffness: 80, damping: 25 })
  const endInView = useInView(endRef, { root: scroller, amount: 0.6 })
  const [hint, setHint] = useState(true)

  const frame = (age) => (ai?.mode === 'ai' ? ai.frames.find((f) => f.age === age)?.src : null)

  useEffect(() => {
    if (!endInView) return
    const id = setTimeout(() => done.current(), 6000)
    return () => clearTimeout(id)
  }, [endInView, done])

  return (
    <div className="relative h-full w-full">
      <GoldParticles density={40} className="z-[1]" />
      {/* journey progress line */}
      <div className="pointer-events-none fixed left-3 top-1/2 z-20 h-[40vh] w-px -translate-y-1/2 bg-white/10 sm:left-6">
        <motion.div className="h-full w-full origin-top bg-gold" style={{ scaleY: bar }} />
      </div>

      <div
        ref={scroller}
        className="no-scrollbar relative z-[2] h-full snap-y snap-proximity overflow-y-auto scroll-smooth"
        onScroll={() => hint && setHint(false)}
      >
        <Section
          tone="bg-[radial-gradient(ellipse_at_30%_40%,#1b2547_0%,#05060b_70%)]"
          kicker="Chapter One · Childhood"
          year="1992"
          title="The little boy who began a beautiful journey."
          visual={<PortraitCard src={frame(6)} age={5} alt="AI-generated childhood portrait" />}
          note={<p className="mt-4 font-sans text-[10px] tracking-[0.2em] text-warm/35 uppercase">{frame(6) ? 'AI-generated from your photo' : 'Illustration'}</p>}
        />

        <Section
          flip
          tone="bg-[radial-gradient(ellipse_at_70%_40%,#14244a_0%,#05060b_70%)]"
          kicker="Chapter Two · Growing Up"
          year="The years"
          title="Every year brought new experiences, memories, and lessons."
          visual={<PortraitCard src={frame(15)} age={15} alt="AI-generated teenage portrait" />}
          note={<p className="mt-4 font-sans text-[10px] tracking-[0.2em] text-warm/35 uppercase">{frame(15) ? 'AI-generated from your photo' : 'Illustration'}</p>}
        />

        <Section
          tone="bg-[radial-gradient(ellipse_at_40%_50%,#2a2236_0%,#0b1530_45%,#05060b_80%)]"
          kicker="Chapter Three · Marriage"
          year="2018"
          title="A beautiful new chapter began with Mathi."
          visual={<Rings />}
          note={<Approx>Approximate year · to be confirmed</Approx>}
        />

        <Section
          flip
          tone="bg-[radial-gradient(ellipse_at_60%_45%,#1f2a4f_0%,#05060b_72%)]"
          kicker="Chapter Four · Family"
          year="Nandhana Sri"
          title="Life became even more beautiful with the arrival of Nandhana Sri."
          visual={<FamilyStars />}
          note={<Approx>About 7 years old</Approx>}
        />

        <Section
          tone="bg-[radial-gradient(ellipse_at_35%_50%,#2a1a0c_0%,#0b0f1f_45%,#05060b_75%)]"
          kicker="Chapter Five · Professional Journey"
          year="Sri Vallal Agency"
          title="Branch MD"
          text="Leading with responsibility and heart — a journey built on trust, dedication and hard work."
          visual={<Emblem />}
        />

        {/* Personality */}
        <section className="relative flex min-h-[100svh] snap-start items-center overflow-hidden px-6 py-24">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,#1c2648_0%,#05060b_70%)]" />
          <motion.div
            className="relative z-10 mx-auto w-full max-w-5xl text-center"
            initial="hidden"
            whileInView="show"
            viewport={{ amount: 0.3 }}
          >
            <motion.p variants={reveal} className="font-sans text-[11px] tracking-[0.35em] text-gold/80 uppercase">
              Chapter Six · The Man He Is
            </motion.p>
            <motion.h2 variants={reveal} custom={1} className="mt-4 font-serif text-4xl text-warm sm:text-6xl">
              His Personality
            </motion.h2>
            <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {VALUES.map((v, i) => (
                <motion.div
                  key={v.title}
                  variants={reveal}
                  custom={2 + i * 0.6}
                  className="group rounded-3xl border border-gold/20 bg-white/[0.03] px-6 py-8 backdrop-blur-sm transition duration-500 hover:border-gold/50 hover:bg-gold/[0.06]"
                >
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#e2c27d" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" className="mx-auto">
                    {v.icon}
                  </svg>
                  <p className="mt-5 font-serif text-2xl text-warm">{v.title}</p>
                </motion.div>
              ))}
            </div>
            <motion.div variants={reveal} custom={5} className="mt-16">
              <p className="font-sans text-[11px] tracking-[0.35em] text-warm/50 uppercase">His signature greeting</p>
              <p className="gold-text glow-gold mt-3 font-serif text-6xl font-medium italic sm:text-8xl">“Vanakam nga!”</p>
            </motion.div>
          </motion.div>
        </section>

        {/* Present day */}
        <section ref={endRef} className="relative flex min-h-[100svh] snap-start items-center justify-center overflow-hidden px-6 py-24 text-center">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,#2b2436_0%,#0b1530_40%,#05060b_80%)]" />
          <motion.div className="relative z-10" initial="hidden" whileInView="show" viewport={{ amount: 0.5 }}>
            <motion.p variants={reveal} className="font-sans text-[11px] tracking-[0.35em] text-gold/80 uppercase">
              The Present
            </motion.p>
            <motion.p variants={reveal} custom={1} className="gold-text mt-3 font-serif text-7xl font-medium sm:text-9xl">
              2026
            </motion.p>
            <motion.p variants={reveal} custom={2} className="mt-4 font-serif text-2xl text-warm/85 italic sm:text-3xl">
              Thirty-four years, and the journey continues…
            </motion.p>
            <motion.div variants={reveal} custom={3} className="mt-10">
              <GhostButton onClick={() => done.current()}>See how far you have come</GhostButton>
            </motion.div>
            <motion.p variants={reveal} custom={4} className="mx-auto mt-14 max-w-sm font-sans text-[10px] leading-relaxed tracking-[0.15em] text-warm/30 uppercase">
              Milestones marked ≈ are approximate. Rings and stars are symbolic artwork.
            </motion.p>
          </motion.div>
        </section>
      </div>

      {hint && (
        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-20 flex flex-col items-center gap-2 text-gold/70"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.4, 1] }}
          transition={{ duration: 3, delay: 2 }}
        >
          <span className="font-sans text-[10px] tracking-[0.35em] uppercase">Scroll through your journey</span>
          <motion.svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" animate={{ y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity }}>
            <path d="m6 9 6 6 6-6" />
          </motion.svg>
        </motion.div>
      )}
    </div>
  )
}
