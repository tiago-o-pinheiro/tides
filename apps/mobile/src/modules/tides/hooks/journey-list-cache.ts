import { getQueryData, setQueryData, type QueryKey } from '@tides/react-kit'
import { Models } from '@tides/models'
import { authStore } from '../../../core/services/auth'
import { journeyCache } from '../../../core/services/cache'
import { recordGatheringHighWater } from '../lib/gathering-high-water'

export const moodEntriesKey = (userId: string): QueryKey => ['mood-entries', userId]

export const persistJourneyEntries = (entries: Models.MoodEntry[]): void => {
  journeyCache.write(entries)
  recordGatheringHighWater(entries)
}

const currentKey = (): QueryKey | null => {
  const userId = authStore.getState().user?.id
  return userId ? moodEntriesKey(userId) : null
}

export const readJourneyList = (): Models.MoodEntry[] => {
  const key = currentKey()
  if (key === null) return []
  return getQueryData<Models.MoodEntry[]>(key) ?? journeyCache.read() ?? []
}

export const writeJourneyList = (next: Models.MoodEntry[]): void => {
  const key = currentKey()
  if (key === null) return
  setQueryData(key, next)
  persistJourneyEntries(next)
}

export const prependJourneyEntry = (entry: Models.MoodEntry): void => {
  const current = readJourneyList().filter((e) => e.id !== entry.id)
  writeJourneyList([entry, ...current])
}

export const forgetJourneyEntry = (id: string): void => {
  const current = readJourneyList()
  if (!current.some((e) => e.id === id)) return
  writeJourneyList(current.filter((e) => e.id !== id))
}

export const replaceJourneyEntry = (id: string, entry: Models.MoodEntry): void => {
  const current = readJourneyList()
  if (!current.some((e) => e.id === id)) {
    prependJourneyEntry(entry)
    return
  }
  writeJourneyList(current.map((e) => (e.id === id ? entry : e)))
}
