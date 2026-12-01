import { useEffect, useState } from 'react'

const DIAL_READY_TIMEOUT_MS = 4000

export const useDialReadyTimeout = (): boolean => {
  const [dialReadyTimedOut, setDialReadyTimedOut] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setDialReadyTimedOut(true), DIAL_READY_TIMEOUT_MS)
    return () => clearTimeout(timer)
  }, [])

  return dialReadyTimedOut
}
