import { useEffect, useRef } from 'react'

// Keeps a stable ref to the latest value (e.g. a callback) so timers don't reset on re-render.
export default function useLatest(value) {
  const ref = useRef(value)
  useEffect(() => {
    ref.current = value
  })
  return ref
}
