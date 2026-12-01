import { useEffect, useRef } from 'react'
import { EMAIL_AUTH_CODE_LENGTH } from '@tides/models'
import { duration } from '@tides/styleguide'

type Options = {
  value: string
  enabled: boolean
  onComplete: () => void
}

export const useCodeAutoSubmit = ({ value, enabled, onComplete }: Options): void => {
  const latestOnComplete = useRef(onComplete)
  latestOnComplete.current = onComplete

  useEffect(() => {
    if (!enabled) return
    if (value.length !== EMAIL_AUTH_CODE_LENGTH) return
    const timer = setTimeout(() => {
      latestOnComplete.current()
    }, duration.slow)
    return () => {
      clearTimeout(timer)
    }
  }, [value, enabled])
}
