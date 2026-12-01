import * as SecureStore from 'expo-secure-store'

// The literal is load-bearing history, not a name. It was the key of the
// retired `paywall.trial-lapsed.note`, whose one-shot occasion the trial-ending
// moment inherits. Changing it re-shows the moment to every user who already
// saw the note.
const TRIAL_ENDING_KEY = 'tides.trialLapseNoteShown'

let availabilityChecked = false
let secureStoreAvailable = true
const memoryFallback = new Map<string, string>()

let trialEndingShown = false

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
      '[tides] SecureStore unavailable on this platform — trial-ending flag uses in-memory storage and will not survive app restarts.',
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

export const primeTrialEndingFlag = async (): Promise<void> => {
  const stored = await readKey(TRIAL_ENDING_KEY)
  trialEndingShown = stored === 'true'
}

export const hasTrialEndingShown = (): boolean => trialEndingShown

export const markTrialEndingShown = async (): Promise<void> => {
  if (trialEndingShown) return
  trialEndingShown = true
  await writeKey(TRIAL_ENDING_KEY, 'true')
}

export const resetTrialEndingFlag = async (): Promise<void> => {
  trialEndingShown = false
  await deleteKey(TRIAL_ENDING_KEY)
}
