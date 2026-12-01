import { Models } from '@tides/models'
import { createPersistedCache, userKey, userLocaleClearKeys, userLocaleKey } from './persisted-cache-core'

export const journeyCache = createPersistedCache<Models.MoodEntry[]>({
  storageKey: userKey('tides.cache.moodEntries.v2'),
  version: 2,
})

const isDreamEntry = (value: unknown): value is Models.DreamEntry => {
  if (!value || typeof value !== 'object') return false
  const dream = value as Record<string, unknown>
  return (
    typeof dream.id === 'string' &&
    typeof dream.localDayKey === 'string' &&
    typeof dream.capturedAt === 'string' &&
    typeof dream.moodSlot === 'number' &&
    typeof dream.descriptor === 'string' &&
    typeof dream.text === 'string'
  )
}

const isDreamList = (data: unknown): data is Models.DreamEntry[] =>
  Array.isArray(data) && data.every(isDreamEntry)

export const dreamsCache = createPersistedCache<Models.DreamEntry[]>({
  storageKey: userKey('tides.cache.dreams.v1'),
  version: 1,
  validate: isDreamList,
})

export type PersistedActiveInsights = {
  items: Models.InsightItem[]
  roomSky: Models.RoomSky | null
  moonRecurrence: Models.InsightItem | null
  leaning: Models.InsightItem | null
}

const isPersistedActiveInsights = (data: unknown): data is PersistedActiveInsights => {
  if (!data || typeof data !== 'object') return false
  const blob = data as Record<string, unknown>
  if (!Array.isArray(blob.items)) return false
  if (blob.roomSky !== null && typeof blob.roomSky !== 'object') return false
  if (blob.moonRecurrence !== null && typeof blob.moonRecurrence !== 'object') return false
  if (blob.leaning !== null && typeof blob.leaning !== 'object') return false
  return true
}

export const activeInsightsCache = createPersistedCache<PersistedActiveInsights>({
  storageKey: userLocaleKey('tides.cache.insightsActive.v2'),
  clearKeys: userLocaleClearKeys('tides.cache.insightsActive.v2'),
  version: 3,
  validate: isPersistedActiveInsights,
})

export const currentInsightCache = createPersistedCache<Models.InsightItem | null>({
  storageKey: userLocaleKey('tides.cache.insightCurrent.v2'),
  clearKeys: userLocaleClearKeys('tides.cache.insightCurrent.v2'),
  version: 2,
})

export const weeklyReflectionCache = createPersistedCache<Models.InsightItem | null>({
  storageKey: userLocaleKey('tides.cache.weeklyReflection.v2'),
  clearKeys: userLocaleClearKeys('tides.cache.weeklyReflection.v2'),
  version: 2,
})

export const weeklyHoroscopeCache = createPersistedCache<Models.InsightItem | null>({
  storageKey: userLocaleKey('tides.cache.weeklyHoroscope.v1'),
  clearKeys: userLocaleClearKeys('tides.cache.weeklyHoroscope.v1'),
  version: 1,
})

export type PersistedLightReflection = {
  localDate: string
  category: string
  key: string
  weekdayIndex?: number
}

export const lightReflectionCache = createPersistedCache<PersistedLightReflection>({
  storageKey: userKey('tides.cache.lightReflection.v2'),
  version: 2,
})

export type PersistedAffectField = {
  userId: string
  field: Models.AffectField
  fetchedAt: number
  lastAnnouncedEntryId: string | null
}

const isAffectFieldEntry = (value: unknown): value is Models.AffectFieldEntry => {
  if (!value || typeof value !== 'object') return false
  const entry = value as Record<string, unknown>
  return (
    typeof entry.id === 'string' &&
    typeof entry.capturedAt === 'string' &&
    typeof entry.intensity === 'number' &&
    (entry.moodSlot === null || typeof entry.moodSlot === 'number')
  )
}

const isPersistedAffectField = (data: unknown): data is PersistedAffectField => {
  if (!data || typeof data !== 'object') return false
  const blob = data as Record<string, unknown>
  if (typeof blob.userId !== 'string') return false
  if (typeof blob.fetchedAt !== 'number') return false
  if (blob.lastAnnouncedEntryId !== null && typeof blob.lastAnnouncedEntryId !== 'string') return false
  if (!blob.field || typeof blob.field !== 'object') return false
  const field = blob.field as Record<string, unknown>
  if (typeof field.truncated !== 'boolean') return false
  if (!Array.isArray(field.entries)) return false
  return field.entries.every(isAffectFieldEntry)
}

export const affectFieldCache = createPersistedCache<PersistedAffectField>({
  storageKey: userKey('tides.cache.affectField.v1'),
  version: 1,
  validate: isPersistedAffectField,
})

// Device-local bookkeeping for the offer on You: how many openings of You have
// shown a drawing, when the offer was last declined, and when a set was last
// kept here. It holds no answer and never crosses the wire. `userId` is mirrored
// inside the blob because the in-memory mirror outlives an account switch until
// the next hydration lands. Both are moments rather than flags because a
// permanent `true` would suppress the recurring offer forever (spec §2.3).
// They stay separate because they are separate acts: `declinedAt` is device-only
// forever, while `keptAt` is a stand-in for the server's `respondedAt` until it
// arrives.
export type PersistedQuestionsOffer = {
  userId: string
  youOpenCount: number
  declinedAt: string | null
  keptAt: string | null
}

const isMoment = (value: unknown): boolean => value === null || typeof value === 'string'

const isPersistedQuestionsOffer = (data: unknown): data is PersistedQuestionsOffer => {
  if (!data || typeof data !== 'object') return false
  const blob = data as Record<string, unknown>
  return (
    typeof blob.userId === 'string' &&
    typeof blob.youOpenCount === 'number' &&
    Number.isInteger(blob.youOpenCount) &&
    blob.youOpenCount >= 0 &&
    isMoment(blob.declinedAt) &&
    isMoment(blob.keptAt)
  )
}

export const questionsOfferCache = createPersistedCache<PersistedQuestionsOffer>({
  storageKey: userKey('tides.cache.questionsOffer.v3'),
  version: 3,
  validate: isPersistedQuestionsOffer,
})
