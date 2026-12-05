import { useEffect, useRef } from 'react'
import { sound } from '../lib/audio.js'

const GOLDS = ['#fff3d6', '#f3dfb0', '#e2c27d', '#d4a75a', '#fffaf0', '#F7931E']
const CONFETTI = ['#e2c27d', '#f3dfb0', '#fbf5ea', '#b8914a', '#F7931E', '#ffb45c']

// Golden fireworks + confetti on one 2D canvas.
export default function Fireworks({ active = true, intensity = 1 }) {
  const ref = useRef(null)
  const confRef = useRef(null)

  useEffect(() => {
    if (!active) return
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const cCanvas = confRef.current
    const cctx = cCanvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    let raf
    let last = performance.now()
    let nextLaunch = 0
    const rockets = []
    const sparks = []
    const confetti = []

    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = cCanvas.width = w * dpr
      canvas.height = cCanvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const launch = () => {
      const x = w * (0.15 + Math.random() * 0.7)
      rockets.push({
        x,
        y: h + 10,
        vx: (Math.random() - 0.5) * 60,
        vy: -(h * 0.75 + Math.random() * h * 0.35),
        target: h * (0.12 + Math.random() * 0.33),
        color: GOLDS[Math.floor(Math.random() * GOLDS.length)],
      })
    }

    const burst = (x, y, color) => {
      const n = Math.round((70 + Math.random() * 60) * (w < 600 ? 0.6 : 1))
      const speed = 120 + Math.random() * 160
      const ring = Math.random() < 0.3
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.05
        const s = ring ? speed : speed * (0.3 + Math.random() * 0.7)
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          life: 1,
          decay: 0.35 + Math.random() * 0.35,
          color: Math.random() < 0.2 ? '#ffffff' : color,
          size: 1 + Math.random() * 1.6,
          trail: [],
        })
      }
      sound.sparkle()
    }

    const addConfetti = (n) => {
      for (let i = 0; i < n; i++) {
        confetti.push({
          x: Math.random() * w,
          y: -20 - Math.random() * h * 0.5,
          vy: 40 + Math.random() * 60,
          vx: (Math.random() - 0.5) * 30,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 6,
          sw: 4 + Math.random() * 5,
          sh: 7 + Math.random() * 8,
          phase: Math.random() * Math.PI * 2,
          color: CONFETTI[Math.floor(Math.random() * CONFETTI.length)],
        })
      }
    }
    addConfetti(Math.round((w < 600 ? 70 : 140) * intensity))

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0,0,0,0.22)'
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'

      if (!reduce && now > nextLaunch) {
        launch()
        if (Math.random() < 0.35) launch()
        nextLaunch = now + (700 + Math.random() * 1300) / intensity
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.vy += 260 * dt
        r.x += r.vx * dt
        r.y += r.vy * dt
        ctx.fillStyle = r.color
        ctx.beginPath()
        ctx.arc(r.x, r.y, 1.8, 0, Math.PI * 2)
        ctx.fill()
        if (r.y <= r.target || r.vy >= -40) {
          burst(r.x, r.y, r.color)
          rockets.splice(i, 1)
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.vx *= 1 - 1.4 * dt
        s.vy = s.vy * (1 - 1.4 * dt) + 70 * dt
        s.x += s.vx * dt
        s.y += s.vy * dt
        s.life -= s.decay * dt
        if (s.life <= 0) {
          sparks.splice(i, 1)
          continue
        }
        const flicker = s.life < 0.4 ? (Math.random() < 0.5 ? 0.3 : 1) : 1
        ctx.globalAlpha = Math.max(0, s.life) * flicker
        ctx.fillStyle = s.color
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      // Confetti on its own crisp layer (no trails)
      cctx.clearRect(0, 0, w, h)
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i]
        c.phase += dt * 3
        c.y += c.vy * dt
        c.x += (c.vx + Math.sin(c.phase) * 25) * dt
        c.rot += c.vr * dt
        if (c.y > h + 20) {
          if (!reduce && Math.random() < 0.6) {
            c.y = -20
            c.x = Math.random() * w
          } else {
            confetti.splice(i, 1)
            continue
          }
        }
        cctx.save()
        cctx.translate(c.x, c.y)
        cctx.rotate(c.rot)
        cctx.scale(1, Math.cos(c.phase * 1.3))
        cctx.fillStyle = c.color
        cctx.globalAlpha = 0.85
        cctx.fillRect(-c.sw / 2, -c.sh / 2, c.sw, c.sh)
        cctx.restore()
      }
      cctx.globalAlpha = 1
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    // open with a celebratory volley
    if (!reduce) setTimeout(() => [0, 1, 2].forEach((i) => setTimeout(launch, i * 180)), 100)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [active, intensity])

  return (
    <>
      <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" />
      <canvas ref={confRef} className="pointer-events-none absolute inset-0 h-full w-full" />
    </>
  )
}
