import { useEffect, useState } from 'react'
import { duration } from '@tides/styleguide'

export const useWaitingLine = (waiting: boolean): { slow: boolean; timedOut: boolean } => {
  const [slow, setSlow] = useState(false)
  const [timedOut, setTimedOut] = useState(false)

  useEffect(() => {
    setSlow(false)
    setTimedOut(false)
    if (!waiting) return undefined
    const slowTimer = setTimeout(() => setSlow(true), duration.waitSlow)
    const longTimer = setTimeout(() => setTimedOut(true), duration.waitLong)
    return () => {
      clearTimeout(slowTimer)
      clearTimeout(longTimer)
    }
  }, [waiting])

  return { slow, timedOut }
}
