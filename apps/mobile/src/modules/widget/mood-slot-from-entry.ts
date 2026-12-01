import { type Models } from '@tides/models'
import { moodWordIndexFromDescriptor } from '../tides/tides.layout'

/**
 * Slot-first, exactly as the app resolves it (see `use-today-mood-color`): the
 * stored `descriptor` is the word in whatever language the entry was saved in,
 * so replaying it verbatim could show a different language under the current UI. The slot is
 * language-free; the cross-locale descriptor map is only the fallback for
 * entries written before slots existed.
 */
export const moodSlotFromEntry = (entry: Models.MoodEntry): number | null => {
  const { moodSlot } = entry
  if (
    moodSlot !== undefined &&
    moodSlot !== null &&
    Number.isInteger(moodSlot) &&
    moodSlot >= 0 &&
    moodSlot <= 4
  ) {
    return moodSlot
  }
  return moodWordIndexFromDescriptor(entry.descriptor)
}
