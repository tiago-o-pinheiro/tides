import { useCallback, useEffect, useState } from 'react'
import { getPermissionState } from '../../notifications'


export type ConsentPermissionStatus = 'unknown' | 'askable' | 'blocked' | 'granted'

export const useNotificationPermissionState = () => {
  const [status, setStatus] = useState<ConsentPermissionStatus>('unknown')
  const [blockedLive, setBlockedLive] = useState(false)

  useEffect(() => {
    let cancelled = false
    getPermissionState().then((snapshot) => {
      if (cancelled) return
      if (snapshot === null) {
        setStatus('askable')
        return
      }
      if (snapshot.granted) {
        setStatus('granted')
        return
      }
      setStatus(snapshot.canAskAgain ? 'askable' : 'blocked')
    })
    return () => {
      cancelled = true
    }
  }, [])

  const markBlockedLive = useCallback(() => {
    setStatus('blocked')
    setBlockedLive(true)
  }, [])

  return { status, blockedLive, markBlockedLive } as const
}
