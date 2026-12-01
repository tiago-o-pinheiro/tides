import * as SecureStore from 'expo-secure-store'

const ACCESS_KEY = 'tides.accessToken'
const REFRESH_KEY = 'tides.refreshToken'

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
      '[tides] SecureStore unavailable on this platform — using in-memory token storage. Tokens will not survive app restarts.',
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

export const getAccessToken = (): Promise<string | null> => readKey(ACCESS_KEY)

export const getRefreshToken = (): Promise<string | null> => readKey(REFRESH_KEY)

export const setTokens = async (tokens: {
  accessToken: string
  refreshToken: string
}): Promise<void> => {
  await Promise.all([
    writeKey(ACCESS_KEY, tokens.accessToken),
    writeKey(REFRESH_KEY, tokens.refreshToken),
  ])
}

export const clearTokens = async (): Promise<void> => {
  await Promise.all([deleteKey(ACCESS_KEY), deleteKey(REFRESH_KEY)])
}
