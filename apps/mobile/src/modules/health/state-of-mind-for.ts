import { type Models } from '@tides/models'
import { STATE_OF_MIND_BY_MOOD_SLOT, type StateOfMindLabelName } from './state-of-mind-table'

export type StateOfMindDraft = {
  kind: 'dailyMood'
  date: Date
  valence: number
  labels: readonly StateOfMindLabelName[]
}

type MomentLike = Pick<Models.MoodEntry, 'intensity' | 'moodSlot' | 'capturedAt'>

const isMoment = (entry: MomentLike | Models.DreamEntry): entry is MomentLike =>
  'intensity' in entry && typeof entry.intensity === 'number'

export const stateOfMindFor = (entry: MomentLike | Models.DreamEntry): StateOfMindDraft | null => {
  if (!isMoment(entry)) return null
  const { moodSlot, intensity } = entry
  if (typeof moodSlot !== 'number' || !Number.isInteger(intensity)) return null
  const valence = STATE_OF_MIND_BY_MOOD_SLOT[moodSlot]?.valence[intensity - 1]
  const labels = STATE_OF_MIND_BY_MOOD_SLOT[moodSlot]?.labels
  const date = new Date(entry.capturedAt)
  if (valence === undefined || labels === undefined || Number.isNaN(date.getTime())) return null
  return { kind: 'dailyMood', date, valence, labels }
}
