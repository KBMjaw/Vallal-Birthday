// Vercel serverless function: identity-preserving AI portraits from his photo.
//
// Uses Vercel AI Gateway with an image model that edits a reference photo
// (default: google/gemini-2.5-flash-image, "Nano Banana").
// Authentication, server-side only, never sent to the browser:
//   - AI_GATEWAY_API_KEY env var, or
//   - the project's automatic Vercel OIDC token (works on Vercel with no setup).
//
//   GET  /api/age                                   -> { available }
//   POST /api/age { image: dataURL, stage: "age-7" } -> { src: dataURL }
//        stages: age-3, age-7, age-12, age-17, age-23, groom

const GATEWAY = 'https://ai-gateway.vercel.sh/v1/chat/completions'
const MODEL = process.env.AI_IMAGE_MODEL || 'google/gemini-2.5-flash-image'
const MAX_IMAGE_CHARS = 3_000_000

const KEEP =
  'Keep it unmistakably the SAME person: preserve his facial identity, face shape, eyes, eyebrows, nose, lips, ears, skin tone and South Indian (Tamil) features exactly, only changed naturally for age. ' +
  'Photorealistic, natural skin texture, soft warm cinematic light, head-and-shoulders portrait, softly blurred warm background. Only one person in the image. No text, no watermark, no borders.'

const AGE_DESC = {
  3: 'a 3-year-old toddler boy with chubby cheeks, in a simple cotton shirt, photographed in Tamil Nadu in 1995',
  7: 'a 7-year-old boy in a school uniform shirt, photographed in Tamil Nadu in 1999',
  12: 'a 12-year-old boy, photographed in Tamil Nadu in 2004',
  17: 'a 17-year-old teenage boy, photographed in Tamil Nadu in 2009',
  23: 'a 23-year-old young man, photographed in 2015',
}

function promptFor(stage) {
  if (stage === 'groom') {
    return (
      'Edit this photo: show this exact same man as a happy groom on his wedding day in traditional Tamil wedding attire — ' +
      'white silk veshti and shirt, gold-bordered angavastram, a jasmine and rose garland — in a softly lit, festive mandapam with golden bokeh. ' +
      KEEP
    )
  }
  const age = Number(String(stage).replace('age-', ''))
  if (!AGE_DESC[age]) return null
  return `Edit this photo: show this exact same person as he would genuinely have looked as ${AGE_DESC[age]}. Realistic family-album childhood photo feel. ${KEEP}`
}

function authToken(req) {
  return process.env.AI_GATEWAY_API_KEY || req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || null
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

function extractImage(json) {
  const msg = json?.choices?.[0]?.message
  const fromImages = msg?.images?.find((i) => i?.image_url?.url)?.image_url?.url
  if (fromImages) return fromImages
  if (Array.isArray(msg?.content)) {
    const part = msg.content.find((p) => p?.type === 'image_url' && p.image_url?.url)
    if (part) return part.image_url.url
  }
  return null
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const token = authToken(req)

  if (req.method === 'GET') return res.status(200).json({ available: Boolean(token), model: MODEL })
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  if (!token) return res.status(503).json({ available: false, reason: 'AI is not configured on this server.' })

  try {
    const body = await readBody(req)
    const { image, stage } = body || {}
    if (typeof image !== 'string' || !/^data:image\/(jpeg|png|webp);base64,/.test(image)) {
      return res.status(400).json({ error: 'A JPEG, PNG or WEBP data URL is required.' })
    }
    if (image.length > MAX_IMAGE_CHARS) return res.status(413).json({ error: 'Image too large.' })
    const prompt = promptFor(stage)
    if (!prompt) return res.status(400).json({ error: 'Unknown stage.' })

    const r = await fetch(GATEWAY, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        stream: false,
        modalities: ['text', 'image'],
        messages: [
          {
            role: 'user',
            content: [
              { type: 'image_url', image_url: { url: image } },
              { type: 'text', text: prompt },
            ],
          },
        ],
      }),
    })
    const text = await r.text()
    if (!r.ok) {
      console.error('[age] gateway', r.status, text.slice(0, 300))
      return res.status(502).json({ available: true, error: 'The AI service could not create this image.' })
    }
    const src = extractImage(JSON.parse(text))
    if (!src) {
      console.error('[age] no image in response', text.slice(0, 300))
      return res.status(502).json({ available: true, error: 'No image was returned.' })
    }
    return res.status(200).json({ available: true, stage, src })
  } catch (e) {
    console.error('[age]', e.message)
    return res.status(e.status || 500).json({ available: true, error: 'The AI service could not process this request.' })
  }
}
