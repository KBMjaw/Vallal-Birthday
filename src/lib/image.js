// Client-side image preparation: fix orientation, resize, compress.

async function decode(file) {
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' })
    } catch {
      /* fall through */
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.decoding = 'async'
    img.src = url
    await img.decode()
    return img
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}

function toDataURL(src, maxSide, quality) {
  const w = src.width
  const h = src.height
  const scale = Math.min(1, maxSide / Math.max(w, h))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(src, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', quality)
}

/**
 * Reads a photo with progress reporting.
 * Returns { display, ai } data URLs (display ~1280px, ai ~640px).
 */
export async function preparePhoto(file, onProgress = () => {}) {
  if (!file || !file.type.startsWith('image/')) throw new Error('Please choose an image file.')
  if (file.size > 25 * 1024 * 1024) throw new Error('That photo is too large (max 25 MB).')

  // Read with progress (useful for large camera images on slow phones).
  await new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 60))
    r.onload = resolve
    r.onerror = () => reject(new Error('Could not read that photo.'))
    r.readAsArrayBuffer(file)
  })
  onProgress(70)
  const bmp = await decode(file)
  onProgress(85)
  const display = toDataURL(bmp, 1280, 0.86)
  const ai = toDataURL(bmp, 640, 0.9)
  if (bmp.close) bmp.close()
  onProgress(100)
  return { display, ai }
}

export async function hashString(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str))
  return Array.from(new Uint8Array(buf).slice(0, 8))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}
