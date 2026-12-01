import { clearQueryStore } from '@tides/react-kit'
import { isHttpError } from '@tides/http-client'
import { Platform } from 'react-native'
import { Models } from '@tides/models'
import { clearNotifySession } from '../../../modules/notifications'
import { clearTodayEntryCache } from '../../../modules/tides/hooks/use-today-entry-cache'
import { clearWidgetPayload } from '../../../modules/widget'
import { clearAllPersistedCaches } from '../cache'
import { outboxStore } from '../outbox/outbox-store'
import { clearPendingEmailConfirmation } from '../prefs/pending-email-confirmation'
import { configureRevenueCat } from '../purchases/revenuecat'
import { apiClient } from './api-client'
import { authStore } from './auth-store'
import { reconcileOnboardedAt } from './reconcile-onboarded-at'
import { clearTokens, getAccessToken } from './token-storage'
import { clearUserCache, readUserCache, writeUserCache } from './user-cache'

const isAuthRejection = (err: unknown): boolean =>
  isHttpError(err) && (err.status === 401 || err.status === 403)

const evict = async (): Promise<void> => {
  authStore.invalidateSession()
  clearQueryStore()
  clearTodayEntryCache()
  clearAllPersistedCaches()
  await outboxStore.clear()
  clearUserCache()
  await clearNotifySession()
  await clearWidgetPayload()
  await clearPendingEmailConfirmation()
  await clearTokens()
  authStore.setGuest()
}

export const bootstrapAuth = async (): Promise<void> => {
  const token = await getAccessToken()
  if (!token) {
    authStore.invalidateSession()
    clearQueryStore()
    clearTodayEntryCache()
    clearAllPersistedCaches()
    await outboxStore.clear()
    clearUserCache()
    await clearNotifySession()
    await clearWidgetPayload()
    await clearPendingEmailConfirmation()
    authStore.setGuest()
    return
  }

  const cachedUser = await readUserCache()
  if (cachedUser) {
    // RevenueCat only ever configures from a server-confirmed profile — see
    // hydrateProfile's success path. A cached paywallEnabled can predate a
    // flag flip, so it must never be trusted to turn the SDK on.
    authStore.setAuthed(cachedUser)
    void hydrateProfile()
    return
  }

  await hydrateProfile()
}

export const hydrateProfile = async (): Promise<void> => {
  const token = await getAccessToken()
  if (!token) return

  try {
    const user = await apiClient.get<Models.User>('/me')
    const reconciled = reconcileOnboardedAt(authStore.getState().user, user)
    authStore.setAuthed(reconciled)
    authStore.setProfileFresh(true)
    writeUserCache(reconciled)
    if (Platform.OS !== 'ios' && reconciled.paywallEnabled) configureRevenueCat(reconciled.id)
  } catch (err) {
    if (isAuthRejection(err)) {
      await evict()
      return
    }

    if (authStore.getState().status === 'authed') return

    const cachedUser = await readUserCache()
    if (cachedUser) {
      authStore.setAuthed(cachedUser)
      return
    }
    authStore.setAuthedPending()
  }
}
