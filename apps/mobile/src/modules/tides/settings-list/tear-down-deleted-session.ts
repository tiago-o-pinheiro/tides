import { clearQueryStore } from '@tides/react-kit'
import { authStore, clearTokens, clearUserCache } from '../../../core/services/auth'
import { clearAllPersistedCaches } from '../../../core/services/cache'
import { outboxStore } from '../../../core/services/outbox'
import {
  clearAppleIdentity,
  clearPendingEmailConfirmation,
  clearPendingOnboardingMood,
  resetFirstCheckinFlag,
  resetTrialEndingFlag,
  resetTrialWelcomeFlag,
} from '../../../core/services/prefs'
import { clearAppleHealthEnabled } from '../../health/apple-health-pref'
import { clearNotifySession } from '../../notifications'
import { clearMoonSignCache } from '../hooks/use-moon-in-sign'
import { clearTodayEntryCache } from '../hooks/use-today-entry-cache'
import { resetSessionGlimpse } from '../paywall/hooks/use-glimpse'

/**
 * Completes the authenticated-session teardown after successful account
 * deletion. Keep the order aligned with the normal sign-out path.
 */
export const tearDownDeletedSession = async (): Promise<void> => {
  clearQueryStore()
  clearTodayEntryCache()
  clearAllPersistedCaches()
  clearMoonSignCache()
  await outboxStore.clear()
  clearUserCache()
  await resetFirstCheckinFlag()
  await resetTrialWelcomeFlag()
  await resetTrialEndingFlag()
  await clearAppleIdentity()
  resetSessionGlimpse()
  clearPendingOnboardingMood()
  await clearPendingEmailConfirmation()
  await clearNotifySession()
  await clearAppleHealthEnabled()
  await clearTokens()
  authStore.setGuest()
}
