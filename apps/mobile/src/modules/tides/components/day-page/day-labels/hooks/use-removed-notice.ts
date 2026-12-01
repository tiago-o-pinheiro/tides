import { useCallback, useEffect, useRef, useState } from 'react'
import { duration } from '@tides/styleguide'

export type RemovedNotice = { labelId: string; word: string }

export const useRemovedNotice = () => {
  const [notice, setNotice] = useState<RemovedNotice | null>(null)
  const [fading, setFading] = useState(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])

  const show = useCallback(
    (next: RemovedNotice) => {
      clearTimers()
      setFading(false)
      setNotice(next)
      timers.current = [
        setTimeout(() => {
          setFading(true)
          timers.current = [setTimeout(() => setNotice(null), duration.background)]
        }, duration.labelUndoHold),
      ]
    },
    [clearTimers],
  )

  const dismiss = useCallback(() => {
    clearTimers()
    setFading(false)
    setNotice(null)
  }, [clearTimers])

  useEffect(() => clearTimers, [clearTimers])

  return { notice, fading, show, dismiss } as const
}
