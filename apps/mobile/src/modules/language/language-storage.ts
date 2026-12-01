import * as SecureStore from 'expo-secure-store'
import { isSupportedLocale, normalizeLocale, type SupportedLocale } from '@tides/translations'

const LANGUAGE_KEY = 'tides.language'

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
  return secureStoreAvailable
}

export const getPersistedLanguage = async (): Promise<SupportedLocale | null> => {
  const available = await checkAvailability()
  const raw = available
    ? await SecureStore.getItemAsync(LANGUAGE_KEY).catch(() => null)
    : (memoryFallback.get(LANGUAGE_KEY) ?? null)
  if (raw === null) return null
  const candidate = raw.trim().toLowerCase()
  if (candidate === 'ca' || candidate.startsWith('ca-')) return normalizeLocale(candidate)
  return isSupportedLocale(candidate) ? candidate : null
}

export const setPersistedLanguage = async (
  next: SupportedLocale,
): Promise<void> => {
  const available = await checkAvailability()
  if (!available) {
    memoryFallback.set(LANGUAGE_KEY, next)
    return
  }
  try {
    await SecureStore.setItemAsync(LANGUAGE_KEY, next)
  } catch {
    memoryFallback.set(LANGUAGE_KEY, next)
  }
}
