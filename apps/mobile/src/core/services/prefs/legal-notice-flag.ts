import * as SecureStore from 'expo-secure-store'

const LEGAL_NOTICE_KEY_PREFIX = 'tides.legalNoticeAck.'

let availabilityChecked = false
let secureStoreAvailable = true
const memoryFallback = new Map<string, string>()

const acknowledgedThisSession = new Map<string, string>()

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
      '[tides] SecureStore unavailable on this platform — the legal-notice acknowledgement uses in-memory storage and will not survive app restarts.',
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

// SecureStore keys accept alphanumerics, ".", "-" and "_" only; a user id that
// ever carried anything else would make the write throw and the notice recur.
const legalNoticeKey = (userId: string): string =>
  `${LEGAL_NOTICE_KEY_PREFIX}${userId.replaceAll(/[^A-Za-z0-9._-]/g, '_')}`

export const readLegalNoticeAck = async (
  userId: string,
): Promise<string | null> => {
  const session = acknowledgedThisSession.get(userId)
  if (session !== undefined) return session
  return readKey(legalNoticeKey(userId))
}

export const markLegalNoticeAcknowledged = async (
  userId: string,
  version: string,
): Promise<void> => {
  if (acknowledgedThisSession.get(userId) === version) return
  acknowledgedThisSession.set(userId, version)
  await writeKey(legalNoticeKey(userId), version)
}
