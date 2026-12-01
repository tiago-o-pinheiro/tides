import * as SecureStore from 'expo-secure-store'

const APPLE_USER_ID_KEY = 'tides.appleUserId'
const APPLE_PENDING_NAME_KEY = 'tides.applePendingName'

export const APPLE_NAME_MAX_LENGTH = 200

export type PendingAppleName = {
  appleUserId: string
  name: string
}

let availabilityChecked = false
let secureStoreAvailable = true
const memoryFallback = new Map<string, string>()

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
      '[tides] SecureStore unavailable on this platform — Apple identity uses in-memory storage and will not survive app restarts.',
    )
  }
  return secureStoreAvailable
}

const readKey = async (key: string): Promise<string | null> => {
  const available = await checkAvailability()
  if (!available) return memoryFallback.get(key) ?? null
  try {
    return await SecureStore.getItemAsync(key)
  } catch (error) {
    if (__DEV__) console.warn('[tides] SecureStore.getItem failed', error)
    return memoryFallback.get(key) ?? null
  }
}

const writeKey = async (key: string, value: string): Promise<void> => {
  const available = await checkAvailability()
  if (!available) {
    memoryFallback.set(key, value)
    return
  }
  try {
    await SecureStore.setItemAsync(key, value)
  } catch (error) {
    if (__DEV__) console.warn('[tides] SecureStore.setItem failed', error)
    memoryFallback.set(key, value)
  }
}

const deleteKey = async (key: string): Promise<void> => {
  const available = await checkAvailability()
  memoryFallback.delete(key)
  if (!available) return
  try {
    await SecureStore.deleteItemAsync(key)
  } catch (error) {
    if (__DEV__) console.warn('[tides] SecureStore.deleteItem failed', error)
  }
}

export const readAppleUserId = async (): Promise<string | null> =>
  readKey(APPLE_USER_ID_KEY)

export const writeAppleUserId = async (appleUserId: string): Promise<void> => {
  await writeKey(APPLE_USER_ID_KEY, appleUserId)
}

// Apple hands over the user's name on the very first authorization only. If the
// sign-in that carried it never reaches our server, the name is gone for good
// unless the user revokes the app in iOS Settings — so it is parked here before
// the request and only released once the server has it.
export const writePendingAppleName = async (
  pending: PendingAppleName,
): Promise<void> => {
  await writeKey(APPLE_PENDING_NAME_KEY, JSON.stringify(pending))
}

export const readPendingAppleName = async (): Promise<PendingAppleName | null> => {
  const stored = await readKey(APPLE_PENDING_NAME_KEY)
  if (!stored) return null
  try {
    const parsed: unknown = JSON.parse(stored)
    if (!parsed || typeof parsed !== 'object') return null
    const { appleUserId, name } = parsed as Partial<PendingAppleName>
    if (typeof appleUserId !== 'string' || appleUserId.length === 0) return null
    if (typeof name !== 'string' || name.length === 0) return null
    return { appleUserId, name }
  } catch {
    return null
  }
}

export const clearPendingAppleName = async (): Promise<void> => {
  await deleteKey(APPLE_PENDING_NAME_KEY)
}

export const clearAppleIdentity = async (): Promise<void> => {
  await deleteKey(APPLE_USER_ID_KEY)
  await deleteKey(APPLE_PENDING_NAME_KEY)
}
