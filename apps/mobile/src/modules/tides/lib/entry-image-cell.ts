import { type Models } from '@tides/models'
import { captureHourOf, pickImageCell, type ImageCell } from '../../../common/lib/image-cell'
import { moodColorIdxFromDescriptor } from '../hooks/journey-entry-view'
import { hasMood } from './has-mood'

export const entryImageCell = (
  entry: Pick<Models.MoodEntry, 'capturedAt' | 'moodSlot' | 'descriptor' | 'captureLocalHour'>,
  localisedMoodWords: readonly string[],
): ImageCell | null => {
  const hour = captureHourOf(entry.capturedAt, entry.captureLocalHour)
  if (hour === null) return null
  const colorIdx = hasMood(entry)
    ? moodColorIdxFromDescriptor(entry.moodSlot, entry.descriptor, localisedMoodWords)
    : null
  return pickImageCell({ hour, colorIdx })
}
