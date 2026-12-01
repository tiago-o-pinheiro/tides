import { type Models } from '@tides/models'
import { MOOD_WORD_COLOR_IDX } from '../tides/tides.layout'
import { moodSlotFromEntry } from './mood-slot-from-entry'

export const moodIdxFromEntry = (entry: Models.MoodEntry): number | null => {
  const wordSlot = moodSlotFromEntry(entry)
  return wordSlot === null ? null : (MOOD_WORD_COLOR_IDX[wordSlot] ?? null)
}
