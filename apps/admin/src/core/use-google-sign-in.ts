import { useCallback, useState } from 'react'
import { isHttpError } from '@tides/http-client'
import { adminApi } from './api'
import { tokenStore } from './token-store'

export type SignInError = 'unauthorized' | 'failed'

export const useGoogleSignIn = () => {
  const [signInError, setSignInError] = useState<SignInError | null>(null)
  const [isExchanging, setIsExchanging] = useState(false)

  const exchange = useCallback(async (idToken: string) => {
    setIsExchanging(true)
    setSignInError(null)
    try {
      const result = await adminApi.authWithGoogle(idToken)
      tokenStore.set(result.token)
    } catch (error) {
      const refused = isHttpError(error) && (error.status === 403 || error.status === 401)
      setSignInError(refused ? 'unauthorized' : 'failed')
    } finally {
      setIsExchanging(false)
    }
  }, [])

  const clearSignInError = useCallback(() => setSignInError(null), [])

  return { signInError, isExchanging, exchange, clearSignInError } as const
}
