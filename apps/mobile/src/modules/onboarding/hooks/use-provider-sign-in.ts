import { useCallback, useEffect, useRef, useState } from 'react'
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin'
import { Models } from '@tides/models'
import { type SupportedLocale } from '@tides/translations'
import { type HazeApi } from '../../../common/components'
import {
  adoptSession,
  apiClient,
  authStore,
  noteProviderName,
  signInWithApple,
} from '../../../core/services/auth'
import { type TranslateFn } from '../../language'

const CANCELLED_VISIBLE_MS = 2500

export type SignInProvider = 'apple' | 'google'

type ErrorKind = 'unreachable' | 'cancelled' | 'generic'

export type SignInError = {
  provider: SignInProvider
  kind: ErrorKind
}

type UseProviderSignInArgs = {
  locale: SupportedLocale
  haze: HazeApi
  t: TranslateFn
  resumedProvider: SignInProvider
}

const readErrorCode = (err: unknown): string | null => {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = (err as { code: unknown }).code
    if (typeof code === 'string') return code
  }
  return null
}

const isLikelyNetworkError = (err: unknown): boolean => {
  if (!err || typeof err !== 'object') return false
  const code = (err as { code?: unknown }).code
  if (typeof code === 'string') {
    if (code === 'ERR_NETWORK' || code === 'ECONNABORTED') return true
  }
  const message = (err as { message?: unknown }).message
  if (typeof message === 'string') {
    const lower = message.toLowerCase()
    if (lower.includes('network')) return true
  }
  return false
}

const APPLE_CANCELLED_CODE = 'ERR_REQUEST_CANCELED'

const isCancellation = (provider: SignInProvider, err: unknown): boolean => {
  const code = readErrorCode(err)
  if (provider === 'apple') return code === APPLE_CANCELLED_CODE
  return code === statusCodes.SIGN_IN_CANCELLED || code === statusCodes.IN_PROGRESS
}

const isUnreachable = (provider: SignInProvider, err: unknown): boolean => {
  if (isLikelyNetworkError(err)) return true
  if (provider === 'google') {
    return readErrorCode(err) === statusCodes.PLAY_SERVICES_NOT_AVAILABLE
  }
  return false
}

export const useProviderSignIn = ({
  locale,
  haze,
  t,
  resumedProvider,
}: UseProviderSignInArgs) => {
  const [pending, setPending] = useState<SignInProvider | null>(null)
  const [error, setError] = useState<SignInError | null>(null)
  const cancelledTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearCancelledTimer = useCallback(() => {
    if (!cancelledTimer.current) return
    clearTimeout(cancelledTimer.current)
    cancelledTimer.current = null
  }, [])

  const showCancelled = useCallback(
    (provider: SignInProvider) => {
      setError({ provider, kind: 'cancelled' })
      cancelledTimer.current = setTimeout(() => {
        setError(null)
      }, CANCELLED_VISIBLE_MS)
    },
    [],
  )

  useEffect(() => {
    const lastError = authStore.consumeLastAuthError()
    if (lastError !== null) setError({ provider: resumedProvider, kind: 'generic' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => clearCancelledTimer, [clearCancelledTimer])

  const signInWithGoogle = useCallback(async (): Promise<'cancelled' | 'done'> => {
    await GoogleSignin.signOut().catch(() => {})
    const response = await GoogleSignin.signIn()
    if (response.type === 'cancelled') return 'cancelled'
    const idToken = response.data.idToken
    if (!idToken) throw new Error('Google returned no identity token.')

    const session = await apiClient.post<
      Models.AuthSession,
      Models.GoogleSignInInput
    >(
      '/auth/google',
      { idToken, locale },
      { ...({ __tidesSkipAuth: true } as unknown as Record<string, unknown>) },
    )
    noteProviderName(session.user.id, response.data.user.name)
    await adoptSession(session)
    return 'done'
  }, [locale])

  const start = useCallback(
    async (provider: SignInProvider) => {
      if (pending) return
      setError(null)
      clearCancelledTimer()
      setPending(provider)

      try {
        if (provider === 'apple') {
          await signInWithApple(locale)
          return
        }
        const outcome = await signInWithGoogle()
        if (outcome === 'cancelled') showCancelled(provider)
      } catch (err) {
        if (isCancellation(provider, err)) {
          showCancelled(provider)
          return
        }
        if (isUnreachable(provider, err)) {
          haze.show({
            message: t('auth.signin.failed.haze'),
            tone: 'unmet',
            dedupeKey: 'auth.signin.failed',
            durationMs: 4000,
            throttleMs: 4000,
          })
          return
        }
        setError({ provider, kind: 'generic' })
      } finally {
        setPending(null)
      }
    },
    [
      pending,
      locale,
      haze,
      t,
      clearCancelledTimer,
      showCancelled,
      signInWithGoogle,
    ],
  )

  return { pending, error, start } as const
}
