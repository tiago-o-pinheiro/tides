import { clearQueryStore } from '@tides/react-kit'
import { GoogleSignin } from '@react-native-google-signin/google-signin'
import { clearAppleHealthEnabled } from '../../../modules/health/apple-health-pref'
import { clearNotifySession } from '../../../modules/notifications'
import { clearMoonSignCache } from '../../../modules/tides/hooks/use-moon-in-sign'
import { clearTodayEntryCache } from '../../../modules/tides/hooks/use-today-entry-cache'
import { resetSessionGlimpse } from '../../../modules/tides/paywall/hooks/use-glimpse'
import { clearAllPersistedCaches } from '../cache'
import { outboxStore } from '../outbox'
import {
  clearAppleIdentity,
  clearPendingEmailConfirmation,
  clearPendingOnboardingMood,
  resetFirstCheckinFlag,
  resetTrialEndingFlag,
  resetTrialWelcomeFlag,
} from '../prefs'
import { apiClient } from './api-client'
import { authStore } from './auth-store'
import { clearTokens, getAccessToken } from './token-storage'
import { clearUserCache } from './user-cache'

const GOOGLE_SIGN_OUT_TIMEOUT_MS = 4_000

const settleWithin = async (work: Promise<void>, timeoutMs: number): Promise<void> => {
  let timeoutHandle: ReturnType<typeof setTimeout> | undefined
  try {
    await Promise.race([
      work,
      new Promise<void>((resolve) => {
        timeoutHandle = setTimeout(resolve, timeoutMs)
      }),
    ])
  } finally {
    clearTimeout(timeoutHandle)
  }
}

// /auth/logout revokes every session this user holds and bumps their token
// version, so it must carry the token this sign-out started with. Letting the
// interceptor read the token at request time would hand it whatever is on disk
// by then — including a session the user signed back into meanwhile.
const revokeServerSession = async (accessToken: string): Promise<void> => {
  try {
    await apiClient.post('/auth/logout', undefined, {
      headers: { Authorization: `Bearer ${accessToken}` },
      ...({ __tidesSkipAuth: true } as unknown as Record<string, unknown>),
    })
  } catch {
  }
}

const signOutOfGoogle = async (): Promise<void> => {
  const work = (async () => {
    try {
      await GoogleSignin.signOut()
    } catch {
    }
  })()
  await settleWithin(work, GOOGLE_SIGN_OUT_TIMEOUT_MS)
}

export const performSignOut = async (): Promise<void> => {
  authStore.invalidateSession()
  const accessToken = await getAccessToken()
  clearQueryStore()
  clearTodayEntryCache()
  clearAllPersistedCaches()
  clearMoonSignCache()
  await outboxStore.clear()
  await resetFirstCheckinFlag()
  await resetTrialWelcomeFlag()
  await resetTrialEndingFlag()
  // An Apple id outliving its session would hand the next account this one's
  // revocation state, and its pending name to the next Apple sign-in.
  await clearAppleIdentity()
  resetSessionGlimpse()
  clearPendingOnboardingMood()
  await clearPendingEmailConfirmation()
  await clearNotifySession()
  await clearAppleHealthEnabled()
  authStore.setGuest()
  clearUserCache()
  await clearTokens()
  if (accessToken) await revokeServerSession(accessToken)
  await signOutOfGoogle()
}
