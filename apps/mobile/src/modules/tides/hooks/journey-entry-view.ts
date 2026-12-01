import { MOOD_WORD_COLOR_IDX, moodWordIndexFromDescriptor } from '../tides.layout'

type MoodIdx = 0 | 1 | 2 | 3 | 4

export type WeekBucket = 'thisWeek' | 'lastWeek' | 'older'

export const moodColorIdxFromDescriptor = (
  moodSlot: number | null | undefined,
  descriptor: string,
  localisedMoodWords: readonly string[],
): MoodIdx => {
  if (moodSlot != null && moodSlot >= 0 && moodSlot <= 4) {
    return MOOD_WORD_COLOR_IDX[moodSlot] ?? 2
  }
  const wordSlot = moodWordIndexFromDescriptor(descriptor)
  if (wordSlot !== null) return MOOD_WORD_COLOR_IDX[wordSlot] ?? 2
  const idx = localisedMoodWords.indexOf(descriptor)
  if (idx === -1) return 2
  return MOOD_WORD_COLOR_IDX[idx] ?? 2
}

export const moodLabelFromDescriptor = (
  moodSlot: number | null | undefined,
  descriptor: string,
  localisedMoodWords: readonly string[],
  fallback: string,
): string => {
  if (moodSlot != null && moodSlot >= 0 && moodSlot <= 4) {
    return localisedMoodWords[moodSlot] ?? fallback
  }
  const wordSlot = moodWordIndexFromDescriptor(descriptor)
  if (wordSlot !== null) return localisedMoodWords[wordSlot] ?? fallback
  return descriptor.length > 0 ? descriptor : fallback
}

const startOfLocalWeek = (date: Date): Date => {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const mondayIndex = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - mondayIndex)
  return start
}

export const bucketByLocalWeek = (capturedAt: Date, now: Date): WeekBucket => {
  if (Number.isNaN(capturedAt.getTime())) return 'older'
  const thisWeekStart = startOfLocalWeek(now)
  const lastWeekStart = new Date(thisWeekStart)
  lastWeekStart.setDate(thisWeekStart.getDate() - 7)
  const nextWeekStart = new Date(thisWeekStart)
  nextWeekStart.setDate(thisWeekStart.getDate() + 7)

  if (capturedAt >= thisWeekStart && capturedAt < nextWeekStart) return 'thisWeek'
  if (capturedAt >= lastWeekStart && capturedAt < thisWeekStart) return 'lastWeek'
  return 'older'
}

export const localDayKey = (now: Date): string =>
  `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`
