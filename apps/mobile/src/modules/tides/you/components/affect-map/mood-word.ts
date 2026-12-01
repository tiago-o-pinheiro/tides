import { MOOD_WORD_KEYS } from '../../../tides.layout'
import { type TranslateFn } from '../../../../language'
import { type MoodSlot } from './lib/affect-map.types'

export const moodWordFor = (t: TranslateFn, slot: MoodSlot): string => {
  const key = MOOD_WORD_KEYS[slot]
  return key === undefined ? '' : t(key)
}
