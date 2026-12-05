import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import GoldParticles from '../components/GoldParticles.jsx'
import { preparePhoto, hashString } from '../lib/image.js'
import { LOGO_SRC } from '../lib/brand.js'

export default function UploadScene({ initialPhoto, onPhotoReady, onContinue }) {
  const [photo, setPhoto] = useState(initialPhoto)
  const [progress, setProgress] = useState(null)
  const [error, setError] = useState('')
  const [drag, setDrag] = useState(false)
  const galleryRef = useRef(null)
  const cameraRef = useRef(null)

  const handleFile = async (file) => {
    if (!file) return
    setError('')
    setProgress(0)
    try {
      const prepared = await preparePhoto(file, setProgress)
      const hash = await hashString(prepared.ai)
      const p = { ...prepared, hash }
      setPhoto(p)
      onPhotoReady?.(p) // start the AI portraits right away, while he presses Continue
    } catch (e) {
      setError(e.message || 'Something went wrong with that photo. Please try another.')
    } finally {
      setTimeout(() => setProgress(null), 400)
    }
  }

  const onInput = (e) => {
    handleFile(e.target.files?.[0])
    e.target.value = ''
  }

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-y-auto px-6 py-10">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,#ffffff_0%,#fff8ef_55%,#ffeedb_100%)]" />
      <div className="drift pointer-events-none absolute -top-1/4 left-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 rounded-full bg-[#F7931E]/10 blur-3xl" />
      <GoldParticles density={70} rgb="247, 147, 30" />

      <motion.div
        className="relative z-10 flex w-full max-w-md flex-col items-center text-center"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <img src={LOGO_SRC} alt="Sri Vallal Agency" className="mb-6 h-14 w-auto" />
        <h1 className="font-serif text-[2.1rem] leading-tight font-medium text-[#2b1a0a] sm:text-5xl">
          <span className="text-[#E8790C]">Mr. Karthik,</span>
          <br />
          Please Upload Your Photo
        </h1>
        <div className="mt-6 h-px w-40 bg-gradient-to-r from-transparent via-[#F7931E] to-transparent" />

        <div
          className={`relative mt-10 aspect-[4/5] w-full max-w-[19rem] overflow-hidden rounded-[2rem] border transition duration-500 ${
            drag ? 'border-[#F7931E] bg-[#F7931E]/10' : 'border-[#F7931E]/40 bg-white shadow-[0_20px_60px_-20px_rgba(247,147,30,.35)]'
          }`}
          onDragOver={(e) => {
            e.preventDefault()
            setDrag(true)
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDrag(false)
            handleFile(e.dataTransfer.files?.[0])
          }}
        >
          <AnimatePresence mode="wait">
            {photo ? (
              <motion.img
                key={photo.hash}
                src={photo.display}
                alt="Your uploaded photo"
                className="absolute inset-0 h-full w-full object-cover"
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9 }}
              />
            ) : (
              <motion.button
                key="empty"
                type="button"
                onClick={() => galleryRef.current?.click()}
                className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-[#E8790C]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="absolute inset-3 rounded-[1.6rem] border border-dashed border-[#F7931E]/35" />
                <span className="pulse-glow flex h-16 w-16 items-center justify-center rounded-full border border-[#F7931E]/50 bg-[#F7931E]/5">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <path d="M12 16V4M7 9l5-5 5 5" />
                    <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
                  </svg>
                </span>
                <span className="font-sans text-xs tracking-[0.25em] uppercase text-[#8a5a2b]">Tap to choose a photo</span>
              </motion.button>
            )}
          </AnimatePresence>

          {progress !== null && (
            <div className="absolute inset-x-6 bottom-6 z-10">
              <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#F7931E]/15">
                <motion.div className="h-full bg-[#F7931E]" animate={{ width: `${progress}%` }} transition={{ ease: 'easeOut' }} />
              </div>
              <p className="mt-2 font-sans text-[11px] tracking-widest text-white drop-shadow uppercase">Preparing photo… {progress}%</p>
            </div>
          )}
        </div>

        <div className="mt-6 flex w-full max-w-[19rem] gap-3">
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#F7931E]/30 bg-white py-3 font-sans text-xs tracking-[0.18em] text-[#6b4320] uppercase transition hover:border-[#F7931E] hover:bg-[#fff4e6]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8Z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
            Camera
          </button>
          <button
            type="button"
            onClick={() => galleryRef.current?.click()}
            className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#F7931E]/30 bg-white py-3 font-sans text-xs tracking-[0.18em] text-[#6b4320] uppercase transition hover:border-[#F7931E] hover:bg-[#fff4e6]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <path d="m3 16 5-5 4 4 3-3 6 6" />
              <circle cx="15.5" cy="8.5" r="1.5" />
            </svg>
            {photo ? 'Change' : 'Gallery'}
          </button>
        </div>
        <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={onInput} />
        <input ref={cameraRef} type="file" accept="image/*" capture="user" className="hidden" onChange={onInput} />

        {error && <p className="mt-4 font-sans text-sm text-red-600">{error}</p>}

        <AnimatePresence>
          {photo && progress === null && (
            <motion.div
              className="mt-8"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <button
                onClick={() => onContinue(photo)}
                className="rounded-full bg-[#F7931E] px-12 py-3.5 font-sans text-[13px] font-medium tracking-[0.28em] text-white uppercase shadow-[0_12px_40px_-10px_rgba(247,147,30,.8)] transition hover:bg-[#E8790C] active:scale-[.98]"
              >
                Continue
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
