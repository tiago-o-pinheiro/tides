import * as SecureStore from 'expo-secure-store'
import { type Models } from '@tides/models'
import { getPersistedCacheUserId } from '../../../core/services/cache'
import {
  deriveGatheringFacts,
  type GatheringFactSource,
  type GatheringFacts,
  type PhaseBucket,
} from './select-gathering'

export type HighWaterRecord = {
  maxEntryCount: number
  minCapturedAt: string | null
  phaseBucketsSeen: PhaseBucket[]
}

const KEY_PREFIX = 'tides.gatheringHighWater'
const VALID_BUCKETS: readonly PhaseBucket[] = ['thin', 'half', 'full', 'dark']

export const EMPTY_HIGH_WATER: HighWaterRecord = {
  maxEntryCount: 0,
  minCapturedAt: null,
  phaseBucketsSeen: [],
}

const keyFor = (userId: string): string => `${KEY_PREFIX}.${userId}`

const mirror = new Map<string, HighWaterRecord>()
const memoryFallback = new Map<string, string>()
const hydrationPromises = new Map<string, Promise<void>>()
const hydrationStatus = new Map<string, 'in-flight' | 'done'>()
const pendingRecords = new Map<string, (readonly Models.MoodEntry[])[]>()
let availabilityChecked = false
let secureStoreAvailable = true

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

const readRaw = async (key: string): Promise<string | null> => {
  const available = await checkAvailability()
  if (!available) return memoryFallback.get(key) ?? null
  try {
    return await SecureStore.getItemAsync(key)
  } catch {
    return memoryFallback.get(key) ?? null
  }
}

const writeRaw = async (key: string, value: string): Promise<void> => {
  const available = await checkAvailability()
  if (!available) {
    memoryFallback.set(key, value)
    return
  }
  try {
    await SecureStore.setItemAsync(key, value)
  } catch {
    memoryFallback.set(key, value)
  }
}

const parseRecord = (raw: string | null): HighWaterRecord | null => {
  if (raw === null) return null
  try {
    const parsed = JSON.parse(raw) as Partial<HighWaterRecord>
    const maxEntryCount =
      typeof parsed.maxEntryCount === 'number' && parsed.maxEntryCount >= 0
        ? Math.floor(parsed.maxEntryCount)
        : 0
    const minCapturedAt =
      typeof parsed.minCapturedAt === 'string' &&
      !Number.isNaN(Date.parse(parsed.minCapturedAt))
        ? parsed.minCapturedAt
        : null
    const phaseBucketsSeen = Array.isArray(parsed.phaseBucketsSeen)
      ? VALID_BUCKETS.filter((bucket) => parsed.phaseBucketsSeen?.includes(bucket))
      : []
    return { maxEntryCount, minCapturedAt, phaseBucketsSeen }
  } catch {
    return null
  }
}

const toFactSource = (entry: Models.MoodEntry): GatheringFactSource => ({
  capturedAt: entry.capturedAt,
  moonPhase: entry.moonPhase?.phase ? { phase: entry.moonPhase.phase } : null,
})

const earlierIso = (a: string | null, b: string | null): string | null => {
  if (a === null) return b
  if (b === null) return a
  return Date.parse(a) <= Date.parse(b) ? a : b
}

const unionBuckets = (
  a: readonly PhaseBucket[],
  b: readonly PhaseBucket[],
): PhaseBucket[] => VALID_BUCKETS.filter((bucket) => a.includes(bucket) || b.includes(bucket))

const factsFromEntries = (entries: readonly Models.MoodEntry[]): GatheringFacts =>
  deriveGatheringFacts(entries.map(toFactSource))

export const mergeHighWater = (
  prev: HighWaterRecord,
  entries: readonly Models.MoodEntry[],
): HighWaterRecord => {
  const facts = factsFromEntries(entries)
  return {
    maxEntryCount: Math.max(prev.maxEntryCount, facts.count),
    minCapturedAt: earlierIso(prev.minCapturedAt, facts.minCapturedAt),
    phaseBucketsSeen: unionBuckets(prev.phaseBucketsSeen, facts.phaseBuckets),
  }
}

const recordsEqual = (a: HighWaterRecord, b: HighWaterRecord): boolean =>
  a.maxEntryCount === b.maxEntryCount &&
  a.minCapturedAt === b.minCapturedAt &&
  a.phaseBucketsSeen.length === b.phaseBucketsSeen.length &&
  a.phaseBucketsSeen.every((bucket, index) => bucket === b.phaseBucketsSeen[index])

const runHydration = async (userId: string): Promise<void> => {
  const diskRecord = parseRecord(await readRaw(keyFor(userId))) ?? EMPTY_HIGH_WATER
  const queued = pendingRecords.get(userId)
  pendingRecords.delete(userId)
  const merged =
    queued === undefined
      ? diskRecord
      : queued.reduce((acc, entries) => mergeHighWater(acc, entries), diskRecord)
  mirror.set(userId, merged)
  hydrationStatus.set(userId, 'done')
  if (!recordsEqual(diskRecord, merged)) {
    await writeRaw(keyFor(userId), JSON.stringify(merged))
  }
}

export const hydrateGatheringHighWater = async (): Promise<void> => {
  const userId = getPersistedCacheUserId()
  if (userId === null) return
  const existing = hydrationPromises.get(userId)
  if (existing !== undefined) {
    await existing
    return
  }
  hydrationStatus.set(userId, 'in-flight')
  const promise = runHydration(userId)
  hydrationPromises.set(userId, promise)
  try {
    await promise
  } finally {
    hydrationPromises.delete(userId)
  }
}

export const recordGatheringHighWater = (entries: readonly Models.MoodEntry[]): void => {
  const userId = getPersistedCacheUserId()
  if (userId === null) return
  if (hydrationStatus.get(userId) === 'in-flight') {
    const queued = pendingRecords.get(userId) ?? []
    queued.push(entries)
    pendingRecords.set(userId, queued)
    return
  }
  const prev = mirror.get(userId) ?? EMPTY_HIGH_WATER
  const next = mergeHighWater(prev, entries)
  if (recordsEqual(prev, next)) return
  mirror.set(userId, next)
  void writeRaw(keyFor(userId), JSON.stringify(next))
}

export const readGatheringFacts = (): GatheringFacts => {
  const userId = getPersistedCacheUserId()
  const record = userId === null ? EMPTY_HIGH_WATER : mirror.get(userId) ?? EMPTY_HIGH_WATER
  return {
    count: record.maxEntryCount,
    minCapturedAt: record.minCapturedAt,
    phaseBuckets: record.phaseBucketsSeen,
  }
}
