import { useEffect, useRef } from 'react'

// Lightweight 2D canvas of drifting golden dust motes.
export default function GoldParticles({ density = 70, className = '', rise = 0.12, warm = false, rgb = null }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf
    let w = 0
    let h = 0
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let parts = []

    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(density * Math.min(1.4, (w * h) / (1280 * 800)) + density * 0.3)
      parts = Array.from({ length: count }, () => spawn(true))
    }

    const spawn = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      r: Math.random() * 1.6 + 0.3,
      vy: -(Math.random() * 0.25 + 0.05) * rise * 6,
      vx: (Math.random() - 0.5) * 0.12,
      a: Math.random() * 0.6 + 0.15,
      tw: Math.random() * Math.PI * 2,
      ts: Math.random() * 0.02 + 0.005,
    })

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const p of parts) {
        if (!reduce) {
          p.x += p.vx
          p.y += p.vy
          p.tw += p.ts
        }
        if (p.y < -10) Object.assign(p, spawn(false))
        const alpha = p.a * (0.6 + 0.4 * Math.sin(p.tw))
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4)
        const c = rgb || (warm ? '255, 214, 150' : '236, 205, 140')
        g.addColorStop(0, `rgba(${c}, ${alpha})`)
        g.addColorStop(1, `rgba(${c}, 0)`)
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(draw)
    }

    resize()
    draw()
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [density, rise, warm, rgb])

  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />
}
