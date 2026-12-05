// Session persistence so a browser refresh doesn't lose the uploaded photo.
const KEY = 'karthik-journey-v1'

export function loadSession() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || 'null')
  } catch {
    return null
  }
}

export function saveSession(patch) {
  try {
    const cur = loadSession() || {}
    sessionStorage.setItem(KEY, JSON.stringify({ ...cur, ...patch }))
  } catch {
    // Storage full or unavailable: the experience still works without it.
  }
}

export function clearSession() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}
