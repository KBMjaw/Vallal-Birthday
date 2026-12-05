// Client for /api/age. Never touches API keys: the server holds them.
import { loadSession, saveSession } from './storage.js'

export const AGES = [3, 7, 12, 17, 23]
const STAGES = [...AGES.map((a) => `age-${a}`), 'groom']
const REQUEST_TIMEOUT = 50 * 1000

// Shrink a returned image to a small JPEG so results fit in session storage.
function compress(src, maxSide = 720) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const s = Math.min(1, maxSide / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * s)
      c.height = Math.round(img.height * s)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      try {
        resolve(c.toDataURL('image/jpeg', 0.84))
      } catch {
        resolve(src)
      }
    }
    img.onerror = () => resolve(null)
    img.src = src
  })
}

async function generate(image, stage, signal) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT)
  const onAbort = () => ctrl.abort()
  signal?.addEventListener('abort', onAbort)
  try {
    const res = await fetch('/api/age', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image, stage }),
      signal: ctrl.signal,
    })
    const data = await res.json().catch(() => ({}))
    if (res.status === 503 || data.available === false) return { unavailable: true }
    if (!res.ok || !data.src) return { failed: true }
    return { src: await compress(data.src) }
  } catch {
    return { failed: true }
  } finally {
    clearTimeout(t)
    signal?.removeEventListener('abort', onAbort)
  }
}

/**
 * Creates AI portraits from his photo (5 ages + a wedding-day portrait), in parallel.
 * Resolves with { mode: 'ai', frames: [{age, src}], groom } or { mode: 'fallback', reason }.
 */
export async function runAgeTransformation(aiImage, photoHash, onUpdate = () => {}, signal) {
  const cached = loadSession()?.ai
  if (cached && cached.hash === photoHash) return cached.result

  let done = 0
  onUpdate({ done, total: STAGES.length })
  const results = await Promise.all(
    STAGES.map((stage) =>
      generate(aiImage, stage, signal).then((r) => {
        onUpdate({ done: ++done, total: STAGES.length })
        return { stage, ...r }
      }),
    ),
  )
  if (signal?.aborted) throw new DOMException('aborted', 'AbortError')
  if (results.every((r) => r.unavailable)) return { mode: 'fallback', reason: 'not-configured' }

  const frames = results
    .filter((r) => r.src && r.stage.startsWith('age-'))
    .map((r) => ({ age: Number(r.stage.slice(4)), src: r.src }))
  const groom = results.find((r) => r.stage === 'groom')?.src || null
  if (frames.length < 3) return { mode: 'fallback', reason: 'generation-failed', groom }

  const result = { mode: 'ai', frames, groom }
  saveSession({ ai: { hash: photoHash, result } })
  return result
}

export function preloadImages(srcs) {
  return Promise.all(
    srcs.filter(Boolean).map(
      (src) =>
        new Promise((resolve) => {
          const img = new Image()
          img.onload = () => resolve(true)
          img.onerror = () => resolve(false)
          img.src = src
        }),
    ),
  )
}

/** Optional real photos added by the family in public/photos/. */
export async function findFamilyPhotos() {
  const tryLoad = async (names) => {
    for (const n of names) {
      const ok = await preloadImages([`/photos/${n}`]).then((r) => r[0])
      if (ok) return `/photos/${n}`
    }
    return null
  }
  const [wedding, family] = await Promise.all([
    tryLoad(['wedding.jpg', 'wedding.jpeg', 'wedding.png', 'wedding.webp']),
    tryLoad(['family.jpg', 'family.jpeg', 'family.png', 'family.webp']),
  ])
  return { wedding, family }
}
