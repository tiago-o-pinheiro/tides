import type { Models } from '@tides/models'
import { MOOD_WORD_COLOR_IDX, moodWordIndexFromDescriptor } from '../../modules/tides/tides.layout'

export type MoodColorIdx = (typeof MOOD_WORD_COLOR_IDX)[number]

export const heldMoodColorIdx = (
  todayEntry: Models.MoodEntry | null,
  localisedMoodWords: readonly string[],
): MoodColorIdx | null => {
  if (todayEntry === null) return null
  const wordSlot = moodWordIndexFromDescriptor(todayEntry.descriptor)
  const slot = wordSlot ?? localisedMoodWords.indexOf(todayEntry.descriptor)
  if (slot < 0) return null
  return MOOD_WORD_COLOR_IDX[slot] ?? null
}
