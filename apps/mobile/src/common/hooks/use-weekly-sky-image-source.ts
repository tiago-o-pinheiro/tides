import { useEffect, useMemo, useState } from 'react'
import type { ImageURISource } from 'react-native'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import { baseURL } from '../../core/services/auth/api-client'
import { getAccessToken } from '../../core/services/auth/token-storage'
import { useAuth } from '../../core/services/auth/auth-store'

export const useWeeklySkyImageSource = (weekKey: string | null): ImageURISource | null => {
  const carriesAstrology = usePlatformFeature('astrology')
  const { status } = useAuth()
  const [token, setToken] = useState<string | null | undefined>(undefined)
  const isWanted = carriesAstrology && weekKey !== null

  useEffect(() => {
    if (!isWanted) return
    let cancelled = false
    getAccessToken()
      .then((value) => {
        if (!cancelled) setToken(value)
      })
      .catch(() => {
        if (!cancelled) setToken(null)
      })
    return () => {
      cancelled = true
    }
  }, [isWanted, status])

  return useMemo(() => {
    if (!isWanted || token === undefined) return null
    const uri = `${baseURL}/sky-images/${weekKey}`
    return token === null ? { uri } : { uri, headers: { Authorization: `Bearer ${token}` } }
  }, [isWanted, token, weekKey])
}
