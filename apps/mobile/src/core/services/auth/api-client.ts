import Constants from 'expo-constants'
import { createHttpClient, type HttpClient } from '@tides/http-client'
import { clearQueryStore } from '@tides/react-kit'
import { Models } from '@tides/models'
import { clearNotifySession } from '../../../modules/notifications'
import { clearTodayEntryCache } from '../../../modules/tides/hooks/use-today-entry-cache'
import { clearAllPersistedCaches } from '../cache'
import { outboxStore } from '../outbox/outbox-store'
import { clearPendingEmailConfirmation } from '../prefs/pending-email-confirmation'
import { authStore } from './auth-store'
import { readCapabilityHeaders } from './capability-headers'
import { clearUserCache } from './user-cache'
import {
  clearTokens,
  getAccessToken as readAccessToken,
  getRefreshToken as readRefreshToken,
  setTokens,
} from './token-storage'

const SERVER_PORT = 8472
const API_PATH = '/api'

const resolveBaseUrl = (): string => {
  const explicit = process.env.EXPO_PUBLIC_API_URL
  if (typeof explicit === 'string' && explicit.length > 0) {
    return explicit
  }

  const hostUri = Constants.expoConfig?.hostUri
  if (typeof hostUri === 'string' && hostUri.length > 0) {
    const host = hostUri.split(':')[0]
    if (host && host.length > 0) {
      return `http://${host}:${SERVER_PORT}${API_PATH}`
    }
  }

  return `http://localhost:${SERVER_PORT}${API_PATH}`
}

export const baseURL = resolveBaseUrl()

const capabilityHeaders = readCapabilityHeaders()

if (__DEV__) {
  console.log('[tides] API base URL:', baseURL)
}

type RefreshOutcome =
  | { kind: 'ok'; tokens: Models.AuthTokenPair }
  | { kind: 'rejected' }
  | { kind: 'transient' }

export const callRefresh = async (refreshToken: string): Promise<RefreshOutcome> => {
  let response: Response
  try {
    response = await fetch(`${baseURL}/auth/refresh`, {
      method: 'POST',
      headers: { ...capabilityHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
  } catch {
    return { kind: 'transient' }
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) return { kind: 'rejected' }
    return { kind: 'transient' }
  }

  try {
    const body = (await response.json()) as Models.AuthTokenPair
    if (!body || typeof body.accessToken !== 'string' || typeof body.refreshToken !== 'string') {
      return { kind: 'rejected' }
    }
    return { kind: 'ok', tokens: body }
  } catch {
    return { kind: 'rejected' }
  }
}

let refreshInFlight: Promise<string | null> | null = null

const evict = async (): Promise<void> => {
  authStore.invalidateSession()
  clearQueryStore()
  clearTodayEntryCache()
  clearAllPersistedCaches()
  await outboxStore.clear()
  clearUserCache()
  await clearNotifySession()
  await clearPendingEmailConfirmation()
  await clearTokens()
  authStore.setGuest()
}

export const performRefresh = async (): Promise<string | null> => {
  const refreshToken = await readRefreshToken()
  if (!refreshToken) {
    await evict()
    return null
  }
  const outcome = await callRefresh(refreshToken)
  if (outcome.kind === 'rejected') {
    await evict()
    return null
  }
  if (outcome.kind === 'transient') {
    return null
  }
  await setTokens(outcome.tokens)
  return outcome.tokens.accessToken
}

export const apiClient: HttpClient = createHttpClient({
  baseURL,
  defaultHeaders: capabilityHeaders,
  getAccessToken: async () => readAccessToken(),
  onRefreshNeeded: async () => {
    if (refreshInFlight) return refreshInFlight
    refreshInFlight = performRefresh().finally(() => {
      refreshInFlight = null
    })
    return refreshInFlight
  },
})
