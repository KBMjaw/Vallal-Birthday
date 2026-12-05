// Client for /api/age. Never touches API keys: the server holds them.
import { loadSession, saveSession } from './storage.js'

const RESULT_TTL = 50 * 60 * 1000 // provider image URLs expire after ~1h
const TIMEOUT = 150 * 1000

/**
 * Starts the AI age transformation and resolves with
 *   { mode: 'ai', frames: [{ age, src }] }   on success
 *   { mode: 'fallback', reason }             when AI is unavailable or fails
 * onUpdate({ done, total }) reports progress.
 */
export async function runAgeTransformation(aiImage, photoHash, onUpdate = () => {}, signal) {
  const cached = loadSession()?.ai
  if (cached && cached.hash === photoHash && Date.now() - cached.at < RESULT_TTL) {
    return { mode: 'ai', frames: cached.frames }
  }

  let start
  try {
    const res = await fetch('/api/age', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: aiImage }),
      signal,
    })
    start = await res.json().catch(() => ({}))
    if (!res.ok || !start.available) {
      return { mode: 'fallback', reason: res.status === 503 ? 'not-configured' : 'service-error' }
    }
  } catch (e) {
    if (e.name === 'AbortError') throw e
    return { mode: 'fallback', reason: 'offline' }
  }

  const jobs = start.jobs
  const ids = jobs.map((j) => j.id).join(',')
  const t0 = Date.now()
  onUpdate({ done: 0, total: jobs.length })

  while (Date.now() - t0 < TIMEOUT) {
    await new Promise((r) => setTimeout(r, 2500))
    if (signal?.aborted) throw new DOMException('aborted', 'AbortError')
    let data
    try {
      const res = await fetch(`/api/age?ids=${encodeURIComponent(ids)}`, { signal })
      data = await res.json()
      if (!res.ok) continue
    } catch (e) {
      if (e.name === 'AbortError') throw e
      continue
    }
    const finished = data.jobs.filter((j) => j.status === 'succeeded' || j.status === 'failed' || j.status === 'canceled')
    onUpdate({ done: finished.length, total: jobs.length })
    if (finished.length === jobs.length) {
      const frames = jobs
        .map((j) => ({ age: j.age, src: data.jobs.find((d) => d.id === j.id)?.output }))
        .filter((f) => f.src)
      // Need most stages for a convincing, honest AI sequence.
      if (frames.length >= jobs.length - 1) {
        saveSession({ ai: { hash: photoHash, at: Date.now(), frames } })
        return { mode: 'ai', frames }
      }
      return { mode: 'fallback', reason: 'generation-failed' }
    }
  }
  return { mode: 'fallback', reason: 'timeout' }
}

export function preloadImages(srcs) {
  return Promise.all(
    srcs.map(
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
