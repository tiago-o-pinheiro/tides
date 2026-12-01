import { useCallback, useRef, useState } from 'react'
import { authStore } from '../../../../core/services/auth'
import { recordAwarenessIntro } from '../lib/record-awareness-intro'

type UseAwarenessIntroAnswerParams = {
  onDone: () => void
  onGranted?: (() => void) | undefined
}

export const useAwarenessIntroAnswer = ({ onDone, onGranted }: UseAwarenessIntroAnswerParams) => {
  const [granting, setGranting] = useState(false)
  const [failed, setFailed] = useState(false)
  const grantInFlight = useRef(false)

  const turnOn = useCallback(async (): Promise<void> => {
    if (grantInFlight.current) return
    grantInFlight.current = true
    setGranting(true)
    setFailed(false)
    try {
      await recordAwarenessIntro('granted')
      onGranted?.()
      onDone()
    } catch {
      setFailed(true)
    } finally {
      grantInFlight.current = false
      setGranting(false)
    }
  }, [onDone, onGranted])

  const skip = useCallback((): void => {
    onDone()
    if (grantInFlight.current) return
    if (authStore.getState().user?.awarenessIntroShown === true) return
    void recordAwarenessIntro('shown').catch(() => {})
  }, [onDone])

  return { granting, failed, turnOn, skip } as const
}
