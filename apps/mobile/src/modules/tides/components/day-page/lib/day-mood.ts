import type { Models } from '@tides/models'
import type { TranslateFn } from '../../../../language'
import { INTENSITY_KEYS, MOOD_WORD_COLOR_IDX, MOOD_WORD_KEYS } from '../../../tides.layout'
import { hasMood } from '../../../lib/has-mood'
import { momentSlotOf } from '../../entry-flow/lib/moment-slot'

export type DayMood = {
  moodWord: string
  intensityWord: string | null
  colorIdx: number
}

const NEUTRAL_COLOR_IDX = 2

const NO_MOOD: DayMood = { moodWord: '', intensityWord: null, colorIdx: NEUTRAL_COLOR_IDX }

export const dayMoodOf = (entry: Models.MoodEntry, t: TranslateFn): DayMood => {
  if (!hasMood(entry)) return NO_MOOD
  const moodWords = MOOD_WORD_KEYS.map((key) => t(key))
  const slot = momentSlotOf(entry, moodWords)
  const intensityKey = INTENSITY_KEYS[entry.intensity - 1]
  return {
    moodWord: slot !== null ? (moodWords[slot] ?? entry.descriptor) : entry.descriptor,
    intensityWord: intensityKey ? t(intensityKey) : null,
    colorIdx: slot !== null ? (MOOD_WORD_COLOR_IDX[slot] ?? NEUTRAL_COLOR_IDX) : NEUTRAL_COLOR_IDX,
  }
}
