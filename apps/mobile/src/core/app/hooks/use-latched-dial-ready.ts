import { useRef, useState } from 'react'

export const useLatchedDialReady = (raw: boolean): boolean => {
  const [latched, setLatched] = useState(raw)
  const hasLatched = useRef(raw)

  if (raw && !hasLatched.current) {
    hasLatched.current = true
    setLatched(true)
  }

  return latched
}
