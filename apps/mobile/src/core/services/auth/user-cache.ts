import * as SecureStore from 'expo-secure-store'
import { Models } from '@tides/models'
import { reconcileOnboardedAt } from './reconcile-onboarded-at'

const KEY = 'tides.user.v1'

let availabilityChecked = false
let secureStoreAvailable = true
let memoryFallback: string | null = null
let onboardedUser: Models.User | null = null

const checkAvailability = async (): Promise<boolean> => {
  if (availabilityChecked) return secureStoreAvailable
  try {
    secureStoreAvailable = await SecureStore.isAvailableAsync()
  } catch {
    secureStoreAvailable = false
  }
  availabilityChecked = true
  if (!secureStoreAvailable && __DEV__) {
    console.warn(
      '[tides] SecureStore unavailable on this platform — using in-memory user cache. The cached user will not survive app restarts.',
    )
  }
  return secureStoreAvailable
}

const isUserShape = (value: unknown): value is Models.User => {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Record<string, unknown>
  return typeof candidate.id === 'string' && 'onboardedAt' in candidate
}

const noteOnboarded = (user: Models.User): void => {
  if (user.onboardedAt !== null) onboardedUser = user
}

const latchOnboardedAt = (user: Models.User): Models.User =>
  onboardedUser?.id === user.id ? reconcileOnboardedAt(onboardedUser, user) : user

export const writeUserCache = (user: Models.User): void => {
  const latched = latchOnboardedAt(user)
  noteOnboarded(latched)
  const blob = JSON.stringify(latched)
  void (async () => {
    const available = await checkAvailability()
    if (!available) {
      memoryFallback = blob
      return
    }
    try {
      await SecureStore.setItemAsync(KEY, blob)
    } catch (error) {
      if (__DEV__) console.warn('[tides] SecureStore.setItem (user) failed', error)
      memoryFallback = blob
    }
  })()
}

export const readUserCache = async (): Promise<Models.User | null> => {
  const available = await checkAvailability()
  let raw: string | null
  if (!available) {
    raw = memoryFallback
  } else {
    try {
      raw = await SecureStore.getItemAsync(KEY)
    } catch (error) {
      if (__DEV__) console.warn('[tides] SecureStore.getItem (user) failed', error)
      raw = memoryFallback
    }
  }
  if (raw === null) return null
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!isUserShape(parsed)) return null
    if (onboardedUser === null) noteOnboarded(parsed)
    return parsed
  } catch {
    return null
  }
}

export const clearUserCache = (): void => {
  memoryFallback = null
  onboardedUser = null
  void (async () => {
    const available = await checkAvailability()
    if (!available) return
    try {
      await SecureStore.deleteItemAsync(KEY)
    } catch (error) {
      if (__DEV__) console.warn('[tides] SecureStore.deleteItem (user) failed', error)
    }
  })()
}
