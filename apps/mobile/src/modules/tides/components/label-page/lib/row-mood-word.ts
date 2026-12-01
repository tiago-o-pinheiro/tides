import { type Models } from '@tides/models'
import { hasMood } from '../../../lib/has-mood'
import { moodWordIndexFromDescriptor } from '../../../tides.layout'

const HIGHEST_MOOD_SLOT = 4

export const moodWordOfRow = (
  row: Pick<Models.LabelPageRow, 'moodSlot' | 'descriptor'>,
  localisedMoodWords: readonly string[],
): string => {
  if (!hasMood(row)) return ''
  if (row.moodSlot !== null && row.moodSlot >= 0 && row.moodSlot <= HIGHEST_MOOD_SLOT) {
    return localisedMoodWords[row.moodSlot] ?? ''
  }
  const slot = moodWordIndexFromDescriptor(row.descriptor)
  if (slot !== null) return localisedMoodWords[slot] ?? ''
  return row.descriptor.trim()
}
