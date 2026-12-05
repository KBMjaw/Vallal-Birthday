// Original, procedurally-composed cinematic score.
// The music is rendered once with an OfflineAudioContext into a WAV file and
// played through an HTML5 <audio> element (looping). Sound effects (cosmic
// swell, big-bang boom, firework sparkles) use a live AudioContext.
// No external audio files or services are used.

const SR = 32000
const BAR = 8 // seconds per chord
const midi = (m) => 440 * Math.pow(2, (m - 69) / 12)

// D major, emotional progression: Dmaj9 – Bm9 – Gmaj7 – A(sus) – repeat
const CHORDS = [
  [50, 57, 61, 64, 66],
  [47, 54, 57, 61, 62],
  [43, 50, 54, 59, 62],
  [45, 52, 57, 59, 64],
]

function impulse(ctx, seconds = 4.5, decay = 2.6) {
  const len = Math.floor(ctx.sampleRate * seconds)
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay)
  }
  return buf
}

function pad(ctx, dest, freq, t, dur) {
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.05, t + 2.8)
  g.gain.setValueAtTime(0.05, t + dur - 1)
  g.gain.linearRampToValueAtTime(0, t + dur + 2.5)
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(700, t)
  lp.frequency.linearRampToValueAtTime(1500, t + dur / 2)
  lp.frequency.linearRampToValueAtTime(800, t + dur + 2)
  lp.connect(g).connect(dest)
  ;[-7, 0, 6].forEach((det, i) => {
    const o = ctx.createOscillator()
    o.type = i === 1 ? 'triangle' : 'sawtooth'
    o.frequency.value = freq
    o.detune.value = det
    const og = ctx.createGain()
    og.gain.value = i === 1 ? 0.9 : 0.18
    o.connect(og).connect(lp)
    o.start(t)
    o.stop(t + dur + 3)
  })
}

function bell(ctx, dest, freq, t, vel = 0.12) {
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vel, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0008, t + 3.2)
  g.connect(dest)
  ;[
    [1, 1],
    [2, 0.28],
    [3, 0.08],
  ].forEach(([mult, amp]) => {
    const o = ctx.createOscillator()
    o.type = 'sine'
    o.frequency.value = freq * mult
    const og = ctx.createGain()
    og.gain.value = amp
    o.connect(og).connect(g)
    o.start(t)
    o.stop(t + 3.4)
  })
}

function encodeWav(buffer) {
  const ch = buffer.numberOfChannels
  const len = buffer.length
  const out = new DataView(new ArrayBuffer(44 + len * ch * 2))
  const w = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)))
  w(0, 'RIFF')
  out.setUint32(4, 36 + len * ch * 2, true)
  w(8, 'WAVE')
  w(12, 'fmt ')
  out.setUint32(16, 16, true)
  out.setUint16(20, 1, true)
  out.setUint16(22, ch, true)
  out.setUint32(24, buffer.sampleRate, true)
  out.setUint32(28, buffer.sampleRate * ch * 2, true)
  out.setUint16(32, ch * 2, true)
  out.setUint16(34, 16, true)
  w(36, 'data')
  out.setUint32(40, len * ch * 2, true)
  const chans = Array.from({ length: ch }, (_, i) => buffer.getChannelData(i))
  let o = 44
  for (let i = 0; i < len; i++) {
    for (let c = 0; c < ch; c++) {
      const s = Math.max(-1, Math.min(1, chans[c][i]))
      out.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true)
      o += 2
    }
  }
  return new Blob([out], { type: 'audio/wav' })
}

async function renderScore() {
  const loopLen = BAR * CHORDS.length
  const tail = 6
  const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext
  const ctx = new Offline(2, SR * (loopLen + tail), SR)
  const master = ctx.createGain()
  master.gain.value = 0.55
  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = -18
  comp.ratio.value = 3
  master.connect(comp).connect(ctx.destination)
  const verb = ctx.createConvolver()
  verb.buffer = impulse(ctx)
  const wet = ctx.createGain()
  wet.gain.value = 0.55
  verb.connect(wet).connect(master)
  const dry = ctx.createGain()
  dry.gain.value = 0.6
  dry.connect(master)
  const bus = ctx.createGain()
  bus.connect(dry)
  bus.connect(verb)

  // Gentle arpeggio pattern (indices into the chord, -1 = rest)
  const pattern = [2, 3, 4, 3, -1, 4, 2, -1]
  CHORDS.forEach((notes, ci) => {
    const t = ci * BAR
    notes.forEach((m, i) => pad(ctx, bus, midi(m - (i === 0 ? 12 : 0)), t, BAR))
    pattern.forEach((idx, step) => {
      if (idx < 0) return
      bell(ctx, bus, midi(notes[idx] + 12), t + step * (BAR / pattern.length) + 0.05, 0.07 + (step % 3 === 0 ? 0.03 : 0))
    })
    // a soft melodic answer at the end of every other bar
    if (ci % 2 === 1) bell(ctx, bus, midi(notes[4] + 24), t + BAR - 1.4, 0.05)
  })

  const rendered = await ctx.startRendering()
  // Wrap the reverb tail onto the start so the loop is seamless.
  const loopSamples = SR * loopLen
  const out = new AudioBuffer({ length: loopSamples, numberOfChannels: 2, sampleRate: SR })
  for (let c = 0; c < 2; c++) {
    const src = rendered.getChannelData(c)
    const dst = out.getChannelData(c)
    dst.set(src.subarray(0, loopSamples))
    for (let i = loopSamples; i < src.length; i++) dst[i - loopSamples] += src[i]
  }
  return URL.createObjectURL(encodeWav(out))
}

class Sound {
  constructor() {
    this.muted = false
    this.audio = null
    this.ctx = null
    this.ready = null
    this.targetVol = 0.6
    this.listeners = new Set()
  }

  /** Begin composing in the background (no user gesture needed). */
  prepare() {
    if (this.ready) return this.ready
    this.audio = new Audio()
    this.audio.loop = true
    this.audio.preload = 'auto'
    this.audio.volume = 0
    this.ready = renderScore()
      .then((url) => {
        this.audio.src = url
      })
      .catch((e) => console.warn('Music unavailable', e))
    return this.ready
  }

  /** Must be called from a user gesture (Continue click). */
  unlock() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!this.ctx) this.ctx = new AC()
      if (this.ctx.state === 'suspended') this.ctx.resume()
      // Prime the <audio> element inside the gesture so iOS allows later play().
      if (this.audio && !this.audio.src) {
        this.audio.src =
          'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
      }
      this.audio?.play().catch(() => {})
      window.speechSynthesis?.getVoices() // load voice list early
    } catch {
      /* ignore */
    }
  }

  async startMusic() {
    await this.prepare()
    if (!this.audio?.src || this.audio.src.startsWith('data:')) return
    this.audio.currentTime = 0
    try {
      await this.audio.play()
    } catch {
      /* autoplay blocked: user can toggle sound */
    }
    this.fadeTo(this.muted ? 0 : this.targetVol, 4000)
  }

  fadeTo(vol, ms = 1500) {
    if (!this.audio) return
    cancelAnimationFrame(this._fade)
    const from = this.audio.volume
    const t0 = performance.now()
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms)
      this.audio.volume = Math.max(0, Math.min(1, from + (vol - from) * k))
      if (k < 1) this._fade = requestAnimationFrame(step)
    }
    this._fade = requestAnimationFrame(step)
  }

  setLevel(level) {
    this.targetVol = level
    if (!this.muted) this.fadeTo(level, 2500)
  }

  toggle() {
    this.muted = !this.muted
    // iOS ignores .volume on media elements, so also use .muted.
    if (this.audio) this.audio.muted = this.muted
    if (this.muted) {
      this.fadeTo(0, 400)
    } else {
      if (this.audio?.paused) this.audio.play().catch(() => {})
      this.fadeTo(this.targetVol, 800)
    }
    this.listeners.forEach((fn) => fn(this.muted))
    return this.muted
  }

  subscribe(fn) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  /** Speak a line with a Tamil voice if the device has one (no-op otherwise or when muted). */
  speak(text, lang = 'ta') {
    try {
      const synth = window.speechSynthesis
      if (!synth || this.muted) return false
      const voices = synth.getVoices()
      const voice = voices.find((v) => v.lang?.toLowerCase().startsWith(lang))
      if (!voice) return false
      const u = new SpeechSynthesisUtterance(text)
      u.voice = voice
      u.lang = voice.lang
      u.rate = 0.85
      u.pitch = 1.05
      this.fadeTo(0.25, 400) // duck the music under the voice
      u.onend = () => this.fadeTo(this.muted ? 0 : this.targetVol, 1200)
      synth.cancel()
      synth.speak(u)
      return true
    } catch {
      return false
    }
  }

  // ---- Sound effects ----
  _sfxOut() {
    if (!this.ctx || this.muted) return null
    const g = this.ctx.createGain()
    g.connect(this.ctx.destination)
    return g
  }

  swell(seconds = 4) {
    const out = this._sfxOut()
    if (!out) return
    const ctx = this.ctx
    const t = ctx.currentTime
    const noise = ctx.createBufferSource()
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    noise.buffer = buf
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 2
    bp.frequency.setValueAtTime(200, t)
    bp.frequency.exponentialRampToValueAtTime(3000, t + seconds)
    out.gain.setValueAtTime(0, t)
    out.gain.linearRampToValueAtTime(0.16, t + seconds * 0.95)
    out.gain.linearRampToValueAtTime(0, t + seconds)
    noise.connect(bp).connect(out)
    noise.start(t)
  }

  boom() {
    const out = this._sfxOut()
    if (!out) return
    const ctx = this.ctx
    const t = ctx.currentTime
    const o = ctx.createOscillator()
    o.type = 'sine'
    o.frequency.setValueAtTime(110, t)
    o.frequency.exponentialRampToValueAtTime(28, t + 2.5)
    out.gain.setValueAtTime(0.0001, t)
    out.gain.exponentialRampToValueAtTime(0.7, t + 0.03)
    out.gain.exponentialRampToValueAtTime(0.0001, t + 4)
    o.connect(out)
    o.start(t)
    o.stop(t + 4)
    // shimmering cymbal-like wash
    const n = ctx.createBufferSource()
    const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3)
    n.buffer = buf
    const hp = ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 2500
    const ng = ctx.createGain()
    ng.gain.value = 0.12
    n.connect(hp).connect(ng).connect(this.ctx.destination)
    n.start(t)
  }

  sparkle() {
    const out = this._sfxOut()
    if (!out) return
    const ctx = this.ctx
    const t = ctx.currentTime
    out.gain.value = 0.035
    for (let i = 0; i < 6; i++) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = 1800 + Math.random() * 2600
      const s = t + i * 0.05 + Math.random() * 0.1
      g.gain.setValueAtTime(0, s)
      g.gain.linearRampToValueAtTime(1, s + 0.005)
      g.gain.exponentialRampToValueAtTime(0.001, s + 0.5)
      o.connect(g).connect(out)
      o.start(s)
      o.stop(s + 0.55)
    }
  }
}

export const sound = new Sound()
