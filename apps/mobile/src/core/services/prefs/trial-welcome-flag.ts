import * as SecureStore from 'expo-secure-store'

const TRIAL_WELCOME_KEY = 'tides.trialWelcomeShown'

let availabilityChecked = false
let secureStoreAvailable = true
const memoryFallback = new Map<string, string>()

let trialWelcomeShown = false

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
      '[tides] SecureStore unavailable on this platform — trial-welcome flag uses in-memory storage and will not survive app restarts.',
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

export const primeTrialWelcomeFlag = async (): Promise<void> => {
  const stored = await readKey(TRIAL_WELCOME_KEY)
  trialWelcomeShown = stored === 'true'
}

export const hasTrialWelcomeShown = (): boolean => trialWelcomeShown

export const markTrialWelcomeShown = async (): Promise<void> => {
  if (trialWelcomeShown) return
  trialWelcomeShown = true
  await writeKey(TRIAL_WELCOME_KEY, 'true')
}

export const resetTrialWelcomeFlag = async (): Promise<void> => {
  trialWelcomeShown = false
  await deleteKey(TRIAL_WELCOME_KEY)
}
