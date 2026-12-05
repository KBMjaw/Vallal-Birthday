// Vercel serverless function: identity-preserving age transformation.
//
// Uses an age-transformation model on Replicate (default: yuval-alaluf/sam,
// "Only a Matter of Style: Age Transformation Using a Style-Based Regression
// Model"). The API token lives ONLY in the server environment variable
// REPLICATE_API_TOKEN and is never sent to the browser.
//
//   POST /api/age            { image: "data:image/jpeg;base64,..." }
//        -> { available: true, jobs: [{ age, id }] }
//        -> 503 { available: false } when no token is configured
//   GET  /api/age?ids=a,b,c  -> { jobs: [{ id, status, output, error }] }

const API = 'https://api.replicate.com/v1'
const MODEL = process.env.AGE_MODEL || 'yuval-alaluf/sam'
const AGES = [1, 3, 6, 10, 15, 21]
const MAX_IMAGE_CHARS = 3_000_000 // ~2.2 MB of base64
const ID_RE = /^[a-z0-9]{10,64}$/i

let cachedVersion = null

async function rep(path, token, init = {}) {
  const res = await fetch(API + path, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  })
  const text = await res.text()
  let json = null
  try {
    json = JSON.parse(text)
  } catch {
    /* ignore */
  }
  if (!res.ok) {
    const msg = (json && (json.detail || json.title)) || text.slice(0, 200)
    const err = new Error(`Replicate ${res.status}: ${msg}`)
    err.status = res.status
    throw err
  }
  return json
}

async function getVersion(token) {
  if (process.env.AGE_MODEL_VERSION) return process.env.AGE_MODEL_VERSION
  if (cachedVersion) return cachedVersion
  const model = await rep(`/models/${MODEL}`, token)
  cachedVersion = model?.latest_version?.id
  if (!cachedVersion) throw new Error('Model version not found')
  return cachedVersion
}

function pickOutput(output) {
  if (!output) return null
  if (typeof output === 'string') return output
  if (Array.isArray(output)) return output[output.length - 1] || null
  if (typeof output === 'object') return output.image || output.url || null
  return null
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body
  if (typeof req.body === 'string') return JSON.parse(req.body)
  const chunks = []
  let size = 0
  for await (const c of req) {
    size += c.length
    if (size > MAX_IMAGE_CHARS + 10_000) throw Object.assign(new Error('Too large'), { status: 413 })
    chunks.push(c)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const token = process.env.REPLICATE_API_TOKEN

  if (!token) {
    return res.status(503).json({
      available: false,
      reason: 'AI age transformation is not configured on this server.',
    })
  }

  try {
    if (req.method === 'POST') {
      const body = await readBody(req)
      const image = body?.image
      if (typeof image !== 'string' || !/^data:image\/(jpeg|png|webp);base64,/.test(image)) {
        return res.status(400).json({ error: 'A JPEG, PNG or WEBP data URL is required.' })
      }
      if (image.length > MAX_IMAGE_CHARS) {
        return res.status(413).json({ error: 'Image too large.' })
      }
      const version = await getVersion(token)
      const jobs = await Promise.all(
        AGES.map(async (age) => {
          const p = await rep('/predictions', token, {
            method: 'POST',
            body: JSON.stringify({ version, input: { image, target_age: String(age) } }),
          })
          return { age, id: p.id }
        }),
      )
      return res.status(200).json({ available: true, jobs })
    }

    if (req.method === 'GET') {
      const ids = String(req.query?.ids || '')
        .split(',')
        .filter((id) => ID_RE.test(id))
        .slice(0, AGES.length)
      if (!ids.length) return res.status(400).json({ error: 'ids required' })
      const jobs = await Promise.all(
        ids.map(async (id) => {
          try {
            const p = await rep(`/predictions/${id}`, token)
            return {
              id,
              status: p.status,
              output: p.status === 'succeeded' ? pickOutput(p.output) : null,
              error: p.status === 'failed' ? 'generation failed' : null,
            }
          } catch (e) {
            return { id, status: 'failed', output: null, error: 'lookup failed' }
          }
        }),
      )
      return res.status(200).json({ jobs })
    }

    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ error: 'Method not allowed' })
  } catch (e) {
    console.error('[age]', e.message)
    return res.status(e.status && e.status < 500 ? 502 : 500).json({
      available: false,
      error: 'The AI service could not process this request.',
    })
  }
}
