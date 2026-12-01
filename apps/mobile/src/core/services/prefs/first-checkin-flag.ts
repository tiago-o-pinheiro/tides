import * as SecureStore from 'expo-secure-store'

const FIRST_CHECKIN_KEY = 'tides.firstCheckinSaved'

let availabilityChecked = false
let secureStoreAvailable = true
const memoryFallback = new Map<string, string>()

let firstCheckinSaved = false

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
      '[tides] SecureStore unavailable on this platform — first-check-in flag uses in-memory storage and will not survive app restarts.',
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

export const primeFirstCheckinFlag = async (): Promise<void> => {
  const stored = await readKey(FIRST_CHECKIN_KEY)
  firstCheckinSaved = stored === 'true'
}

export const hasFirstCheckinSaved = (): boolean => firstCheckinSaved

export const markFirstCheckinSaved = async (): Promise<void> => {
  if (firstCheckinSaved) return
  firstCheckinSaved = true
  await writeKey(FIRST_CHECKIN_KEY, 'true')
}

export const resetFirstCheckinFlag = async (): Promise<void> => {
  firstCheckinSaved = false
  await deleteKey(FIRST_CHECKIN_KEY)
}
