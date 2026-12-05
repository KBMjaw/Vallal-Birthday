import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import UploadScene from './scenes/UploadScene.jsx'
import IntroScene from './scenes/IntroScene.jsx'
import BirthScene from './scenes/BirthScene.jsx'
import TransformScene from './scenes/TransformScene.jsx'
import StoryScene from './scenes/StoryScene.jsx'
import FinaleScene from './scenes/FinaleScene.jsx'
import { SoundToggle } from './components/Controls.jsx'
import { sound } from './lib/audio.js'
import { runAgeTransformation, findFamilyPhotos } from './lib/ageApi.js'
import { loadSession, saveSession } from './lib/storage.js'

const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, transition: { duration: 0.5, ease: 'easeInOut' } },
}

export default function App() {
  const [stage, setStage] = useState('upload')
  const [photo, setPhoto] = useState(() => loadSession()?.photo || null)
  const [ai, setAi] = useState({ status: 'idle', progress: null, result: null })
  const abortRef = useRef(null)
  const aiHashRef = useRef(null)
  const [familyPhotos, setFamilyPhotos] = useState({ wedding: null, family: null })

  useEffect(() => {
    sound.prepare()
    findFamilyPhotos().then(setFamilyPhotos)
    // Warm up the 3D universe bundle while the upload screen is showing.
    const id = setTimeout(() => import('./components/Cosmos.jsx'), 1500)
    return () => clearTimeout(id)
  }, [])

  const startAI = useCallback((p) => {
    if (aiHashRef.current === p.hash) return // already running / done for this photo
    aiHashRef.current = p.hash
    abortRef.current?.abort()
    const ctrl = new AbortController()
    abortRef.current = ctrl
    setAi({ status: 'pending', progress: null, result: null })
    runAgeTransformation(p.ai, p.hash, (progress) => setAi((s) => ({ ...s, progress })), ctrl.signal)
      .then((result) => setAi({ status: 'done', progress: null, result }))
      .catch((e) => {
        if (e.name !== 'AbortError') setAi({ status: 'done', progress: null, result: { mode: 'fallback', reason: 'error' } })
      })
  }, [])

  const handleContinue = (p) => {
    sound.unlock() // inside the click gesture
    setPhoto(p)
    saveSession({ photo: p })
    startAI(p)
    setStage('intro')
    sound.startMusic()
  }

  const replay = () => {
    sound.unlock()
    sound.setLevel(0.6)
    sound.startMusic()
    if (photo) startAI(photo)
    setStage('intro')
  }

  const useFallbackNow = () =>
    setAi((s) => (s.status === 'done' ? s : { status: 'done', progress: null, result: { mode: 'fallback', reason: 'skipped' } }))

  return (
    <div className="relative h-full w-full overflow-hidden bg-ink">
      {stage !== 'upload' && <SoundToggle />}
      <AnimatePresence mode="wait">
        {stage === 'upload' && (
          <motion.div key="upload" className="absolute inset-0" {...fade}>
            <UploadScene initialPhoto={photo} onPhotoReady={startAI} onContinue={handleContinue} />
          </motion.div>
        )}
        {stage === 'intro' && (
          <motion.div key="intro" className="absolute inset-0" {...fade}>
            <IntroScene photo={photo} onDone={() => setStage('birth')} />
          </motion.div>
        )}
        {stage === 'birth' && (
          <motion.div key="birth" className="absolute inset-0" {...fade}>
            <BirthScene onDone={() => setStage('transform')} />
          </motion.div>
        )}
        {stage === 'transform' && (
          <motion.div key="transform" className="absolute inset-0" {...fade}>
            <TransformScene photo={photo} ai={ai} onSkipWait={useFallbackNow} onDone={() => setStage('story')} />
          </motion.div>
        )}
        {stage === 'story' && (
          <motion.div key="story" className="absolute inset-0" {...fade}>
            <StoryScene ai={ai.result} familyPhotos={familyPhotos} onDone={() => setStage('finale')} />
          </motion.div>
        )}
        {stage === 'finale' && (
          <motion.div key="finale" className="absolute inset-0" {...fade}>
            <FinaleScene photo={photo} onReplay={replay} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
