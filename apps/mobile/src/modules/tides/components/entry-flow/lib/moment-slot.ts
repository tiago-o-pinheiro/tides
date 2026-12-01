import { type Models } from '@tides/models'
import { moodWordIndexFromDescriptor } from '../../../tides.layout'

export const momentSlotOf = (
  entry: Pick<Models.MoodEntry, 'moodSlot' | 'descriptor'>,
  moodWords: readonly string[],
): number | null => {
  if (entry.moodSlot != null && entry.moodSlot >= 0 && entry.moodSlot <= 4) return entry.moodSlot
  const fromDescriptor = moodWordIndexFromDescriptor(entry.descriptor)
  if (fromDescriptor !== null) return fromDescriptor
  const localised = moodWords.indexOf(entry.descriptor)
  return localised >= 0 ? localised : null
}
