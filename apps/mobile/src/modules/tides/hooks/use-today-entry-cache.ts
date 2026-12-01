import * as SecureStore from 'expo-secure-store'
import { Models } from '@tides/models'
import { stringifyForStorage } from '../../../core/services/cache/stringify-for-storage'
import { authStore } from '../../../core/services/auth/auth-store'
import { type ResolvedPlace } from '../lib/place-label'


const KEY = 'tides.todayEntry.v1'

type PersistedPlace = ResolvedPlace & { userId: string }

type Persisted = {
  rangeFrom: string
  entry: Models.MoodEntry | null
  entryUserId?: string
  place?: PersistedPlace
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
  return secureStoreAvailable
}

const readRaw = async (): Promise<string | null> => {
  const available = await checkAvailability()
  if (!available) return memoryFallback.get(KEY) ?? null
  try {
    return await SecureStore.getItemAsync(KEY)
  } catch {
    return memoryFallback.get(KEY) ?? null
  }
}

const writeRaw = async (value: string): Promise<void> => {
  const available = await checkAvailability()
  if (!available) {
    memoryFallback.set(KEY, value)
    return
  }
  try {
    await SecureStore.setItemAsync(KEY, value)
  } catch {
    memoryFallback.set(KEY, value)
  }
}

const deleteRaw = async (): Promise<void> => {
  const available = await checkAvailability()
  if (!available) {
    memoryFallback.delete(KEY)
    return
  }
  try {
    await SecureStore.deleteItemAsync(KEY)
  } catch {
    memoryFallback.delete(KEY)
  }
}

const parsePlace = (value: unknown): PersistedPlace | null => {
  if (!value || typeof value !== 'object') return null
  const candidate = value as Record<string, unknown>
  if (typeof candidate.label !== 'string') return null
  if (typeof candidate.userId !== 'string') return null
  if (candidate.source !== 'live' && candidate.source !== 'saved') return null
  return {
    label: candidate.label,
    source: candidate.source,
    freshness: candidate.freshness === 'fresh' ? 'fresh' : 'stale',
    userId: candidate.userId,
  }
}

const parsePersisted = (raw: string | null): Persisted | null => {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') return null
    const candidate = parsed as {
      rangeFrom?: unknown
      entry?: unknown
      entryUserId?: unknown
      place?: unknown
    }
    if (typeof candidate.rangeFrom !== 'string') return null
    const entry =
      candidate.entry && typeof candidate.entry === 'object'
        ? (candidate.entry as Models.MoodEntry)
        : null
    const entryUserId =
      typeof candidate.entryUserId === 'string' ? candidate.entryUserId : undefined
    const place = parsePlace(candidate.place)
    if (!entry && !place) return null
    return {
      rangeFrom: candidate.rangeFrom,
      entry,
      ...(entryUserId ? { entryUserId } : {}),
      ...(place ? { place } : {}),
    }
  } catch {
    return null
  }
}

let cached: Persisted | null = null
let hydratedPromise: Promise<void> | null = null

const isOlderThanCachedDay = (rangeFrom: string): boolean =>
  cached !== null && Date.parse(rangeFrom) < Date.parse(cached.rangeFrom)

export const hydrateTodayEntryCache = (): Promise<void> => {
  if (hydratedPromise) return hydratedPromise
  hydratedPromise = (async () => {
    cached = parsePersisted(await readRaw())
  })()
  return hydratedPromise
}

export const readTodayEntryCache = (
  rangeFrom: string,
  userId: string | null,
): Models.MoodEntry | null => {
  if (!cached) return null
  if (cached.rangeFrom !== rangeFrom) return null
  if (userId === null || cached.entryUserId !== userId) return null
  return cached.entry
}

export const writeTodayEntryCache = (
  rangeFrom: string,
  entry: Models.MoodEntry | null,
): void => {
  if (isOlderThanCachedDay(rangeFrom)) return
  if (!entry) {
    cached = null
    void deleteRaw()
    return
  }
  const userId = authStore.getState().user?.id
  const place = cached?.rangeFrom === rangeFrom ? cached.place : undefined
  cached = {
    rangeFrom,
    entry,
    ...(userId ? { entryUserId: userId } : {}),
    ...(place ? { place } : {}),
  }
  void writeRaw(stringifyForStorage(cached))
}

export const readTodayPlaceCache = (
  rangeFrom: string,
  userId: string | null,
): ResolvedPlace | null => {
  if (!cached || !cached.place) return null
  if (cached.rangeFrom !== rangeFrom) return null
  if (userId === null || cached.place.userId !== userId) return null
  return {
    label: cached.place.label,
    source: cached.place.source,
    freshness: cached.place.freshness,
  }
}

export const writeTodayPlaceCache = (
  rangeFrom: string,
  userId: string,
  place: ResolvedPlace,
): void => {
  if (isOlderThanCachedDay(rangeFrom)) return
  const entry = cached?.rangeFrom === rangeFrom ? cached.entry : null
  const entryUserId = cached?.rangeFrom === rangeFrom ? cached.entryUserId : undefined
  cached = {
    rangeFrom,
    entry,
    ...(entryUserId ? { entryUserId } : {}),
    place: { ...place, userId },
  }
  void writeRaw(stringifyForStorage(cached))
}

export const clearTodayEntryCache = (): void => {
  cached = null
  void deleteRaw()
}
