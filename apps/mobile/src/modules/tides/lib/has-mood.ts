import type { Models } from '@tides/models'

type MoodFields = Pick<Models.MoodEntry, 'moodSlot' | 'descriptor'>

const MOOD_SLOT_COUNT = 5

export const hasMood = ({ moodSlot, descriptor }: MoodFields): boolean => {
  const holdsSlot = moodSlot != null && moodSlot >= 0 && moodSlot < MOOD_SLOT_COUNT
  return holdsSlot || descriptor.trim().length > 0
}
