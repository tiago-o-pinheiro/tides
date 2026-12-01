import { type Models } from '@tides/models'
import { localEpochDay } from './local-date'

export const savedBeforeToday = (
  entries: readonly Models.MoodEntry[] | null,
  now: Date,
): boolean => {
  if (entries === null) return false
  const today = localEpochDay(now)
  return entries.some((entry) => localEpochDay(new Date(entry.capturedAt)) < today)
}
