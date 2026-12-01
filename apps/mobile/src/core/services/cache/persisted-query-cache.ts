import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  CACHEABLE_LOCALES,
  createPersistedCache,
  getPersistedCacheLocale,
  getPersistedCacheUserId,
  setPersistedCacheLocale,
  setPersistedCacheUserId,
  type PersistedCache,
} from './persisted-cache-core'
import {
  activeInsightsCache,
  affectFieldCache,
  currentInsightCache,
  dreamsCache,
  journeyCache,
  lightReflectionCache,
  questionsOfferCache,
  weeklyHoroscopeCache,
  weeklyReflectionCache,
  type PersistedActiveInsights,
  type PersistedAffectField,
  type PersistedLightReflection,
  type PersistedQuestionsOffer,
} from './persisted-simple-caches'
import {
  dailyBeatsCache,
  memoryThreadCache,
  droppedThreadLabelsCache,
  placeLabelCache,
  promptHistoryCache,
  skyEchoCache,
  type PersistedDailyBeats,
  type PersistedMemoryThreadSelection,
  type PersistedMemoryThreadState,
  type PersistedPlaceLabel,
  type PersistedPlaceLabels,
  type PersistedPromptHistory,
  type PersistedShownPrompt,
  type PersistedSkyEchoState,
} from './persisted-domain-caches'
import {
  essayCatalogCache,
  essayStatesCache,
  type PersistedEssayCatalog,
  type PersistedEssayStates,
} from './persisted-essay-caches'
import { entryEditDraftCache } from './persisted-edit-drafts'
import { echoesOverviewCache, openThreadsCache } from './persisted-echoes-caches'
import { keptWordsCache } from './persisted-kept-words'
import { dreamWordsCache } from './persisted-dream-words'

export {
  createPersistedCache,
  setPersistedCacheLocale,
  getPersistedCacheLocale,
  setPersistedCacheUserId,
  getPersistedCacheUserId,
}
export type { PersistedCache }

export {
  journeyCache,
  dreamsCache,
  activeInsightsCache,
  currentInsightCache,
  weeklyReflectionCache,
  weeklyHoroscopeCache,
  lightReflectionCache,
  affectFieldCache,
  questionsOfferCache,
}
export type {
  PersistedActiveInsights,
  PersistedAffectField,
  PersistedLightReflection,
  PersistedQuestionsOffer,
}

export {
  skyEchoCache,
  memoryThreadCache,
  droppedThreadLabelsCache,
  dailyBeatsCache,
  placeLabelCache,
  promptHistoryCache,
}
export { essayCatalogCache, essayStatesCache }
export type { PersistedEssayCatalog, PersistedEssayStates }
export {
  entryEditDraftCache,
  readEntryEditDraft,
  readEntryEditDrafts,
  keepEntryEditDraft,
  discardEntryEditDraft,
  discardEntryEditDraftIfUnchanged,
  readNewEntryDraft,
  readCommittingNewEntryDrafts,
  settleCommittingNewEntryDraft,
  keepNewEntryDraft,
  discardNewEntryDrafts,
} from './persisted-edit-drafts'
export type { EntryEditDraft, EntryEditDraftScope, NewEntryDraftOnDay } from './persisted-edit-drafts'
export {
  keptWordsCache,
  readKeptWords,
  subscribeKeptWords,
  takeKeptWordsAnnouncement,
  keepWordsAside,
  keptWordsOn,
  discardKeptWords,
} from './persisted-kept-words'
export type { KeptMoment, KeptWords, KeptWordsById, KeptWordsOnDay } from './persisted-kept-words'
export {
  dreamWordsCache,
  readDreamWords,
  subscribeDreamWords,
  keepDreamWordsAside,
  dreamWordsOn,
  discardDreamWords,
  restoreDreamWords,
} from './persisted-dream-words'
export type { KeptDreamWords, KeptDreamWordsById, KeptDreamWordsOnNight } from './persisted-dream-words'
export type {
  PersistedSkyEchoState,
  PersistedMemoryThreadState,
  PersistedMemoryThreadSelection,
  PersistedDailyBeats,
  PersistedPlaceLabel,
  PersistedPlaceLabels,
  PersistedPromptHistory,
  PersistedShownPrompt,
}

type PersistedCacheLifecycle = {
  hydrate: () => Promise<void>
  clear: () => void
}

// One list, two lifecycles. A cache reachable by clearAllPersistedCaches but
// absent from boot hydration never resolves whenHydrated(), and any reader that
// awaits it stalls forever with no error to see — that is how the memory thread
// card became unreachable on device while every static suite stayed green.
const persistedCaches: readonly PersistedCacheLifecycle[] = [
  journeyCache,
  dreamsCache,
  echoesOverviewCache,
  openThreadsCache,
  lightReflectionCache,
  skyEchoCache,
  memoryThreadCache,
  droppedThreadLabelsCache,
  dailyBeatsCache,
  placeLabelCache,
  promptHistoryCache,
  entryEditDraftCache,
  keptWordsCache,
  dreamWordsCache,
  activeInsightsCache,
  currentInsightCache,
  weeklyReflectionCache,
  weeklyHoroscopeCache,
  affectFieldCache,
  questionsOfferCache,
  essayCatalogCache,
  essayStatesCache,
]

export const clearAllPersistedCaches = (): void => {
  for (const cache of persistedCaches) cache.clear()
}

export const hydrateAllPersistedCaches = async (): Promise<void> => {
  await Promise.allSettled(persistedCaches.map((cache) => cache.hydrate()))
}

const LEGACY_PERSISTED_KEYS: readonly string[] = [
  'tides.cache.moodEntries.v2',
  ...[
    'tides.cache.insightsActive.v2',
    'tides.cache.insightCurrent.v2',
    'tides.cache.weeklyReflection.v2',
    'tides.cache.weeklyHoroscope.v1',
    'tides.cache.natalStory.v1',
  ].flatMap((base) => CACHEABLE_LOCALES.map((locale) => `${base}.${locale}`)),
]

const RETIRED_KEY_PREFIXES = ['tides.cache.natalStory.v1.'] as const
const LEGACY_PURGE_FLAG = 'tides.cache.legacyPurged.v2'

export const purgeLegacyPersistedCaches = async (): Promise<void> => {
  try {
    if ((await AsyncStorage.getItem(LEGACY_PURGE_FLAG)) !== null) return
    const retiredKeys = (await AsyncStorage.getAllKeys()).filter((key) =>
      RETIRED_KEY_PREFIXES.some((prefix) => key.startsWith(prefix)),
    )
    await AsyncStorage.multiRemove([...LEGACY_PERSISTED_KEYS, ...retiredKeys])
    await AsyncStorage.setItem(LEGACY_PURGE_FLAG, '1')
  } catch {}
}
