import { useCallback, useEffect, useState } from 'react'
import { AppState } from 'react-native'
import { EMAIL_AUTH_CODE_TTL_MINUTES } from '@tides/models'

const TTL_MS = EMAIL_AUTH_CODE_TTL_MINUTES * 60 * 1000

// Every code failure collapses into one wire error on purpose, so the client
// owns the clock: the rested state arrives before six digits are typed into a
// code that is already gone.
export const useCodeClock = () => {
  const [issuedAt, setIssuedAt] = useState(() => Date.now())
  const [expired, setExpired] = useState(false)

  useEffect(() => {
    if (expired) return
    const remaining = issuedAt + TTL_MS - Date.now()
    if (remaining <= 0) {
      setExpired(true)
      return
    }
    const timer = setTimeout(() => {
      setExpired(true)
    }, remaining)
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active' && Date.now() - issuedAt >= TTL_MS) setExpired(true)
    })
    return () => {
      clearTimeout(timer)
      subscription.remove()
    }
  }, [issuedAt, expired])

  const restart = useCallback(() => {
    setIssuedAt(Date.now())
    setExpired(false)
  }, [])

  const expire = useCallback(() => {
    setExpired(true)
  }, [])

  return { expired, restart, expire } as const
}
