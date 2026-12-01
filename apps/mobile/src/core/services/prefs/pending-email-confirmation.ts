import * as SecureStore from 'expo-secure-store'

const PENDING_EMAIL_CONFIRMATION_KEY = 'tides.pendingEmailConfirmation'

let availabilityChecked = false
let secureStoreAvailable = true
let memoryFallback: string | null = null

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
      '[tides] SecureStore unavailable on this platform — the pending confirmation address uses in-memory storage and will not survive app restarts.',
    )
  }
  return secureStoreAvailable
}

export const readPendingEmailConfirmation = async (): Promise<string | null> => {
  const available = await checkAvailability()
  if (!available) return memoryFallback
  try {
    return await SecureStore.getItemAsync(PENDING_EMAIL_CONFIRMATION_KEY)
  } catch (error) {
    if (__DEV__) console.warn('[tides] SecureStore.getItem (pending email) failed', error)
    return memoryFallback
  }
}

export const writePendingEmailConfirmation = async (email: string): Promise<void> => {
  const available = await checkAvailability()
  if (!available) {
    memoryFallback = email
    return
  }
  try {
    await SecureStore.setItemAsync(PENDING_EMAIL_CONFIRMATION_KEY, email)
  } catch (error) {
    if (__DEV__) console.warn('[tides] SecureStore.setItem (pending email) failed', error)
    memoryFallback = email
  }
}

export const clearPendingEmailConfirmation = async (): Promise<void> => {
  memoryFallback = null
  const available = await checkAvailability()
  if (!available) return
  try {
    await SecureStore.deleteItemAsync(PENDING_EMAIL_CONFIRMATION_KEY)
  } catch (error) {
    if (__DEV__) {
      console.warn('[tides] SecureStore.deleteItem (pending email) failed', error)
    }
  }
}
