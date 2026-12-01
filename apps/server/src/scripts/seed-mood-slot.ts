import type { SeededRng } from '@tides/patterns'
import { dictionaries, type SupportedLocale, type TranslationKey } from '@tides/translations'

const MOOD_WORD_KEY_BY_SLOT: readonly TranslationKey[] = [
  'today.mood.0',
  'today.mood.1',
  'today.mood.2',
  'today.mood.3',
  'today.mood.4',
] as const

export const MOOD_SLOT = {
  bright: 0,
  atEase: 1,
  okay: 2,
  restless: 3,
  sad: 4,
} as const

export type MoodSlot = (typeof MOOD_SLOT)[keyof typeof MOOD_SLOT]

export const MOOD_SLOT_WEIGHTS: ReadonlyArray<readonly [MoodSlot, number]> = [
  [MOOD_SLOT.bright, 0.12],
  [MOOD_SLOT.atEase, 0.22],
  [MOOD_SLOT.okay, 0.32],
  [MOOD_SLOT.restless, 0.2],
  [MOOD_SLOT.sad, 0.14],
]

export const pickMoodSlot = (rng: SeededRng): MoodSlot => {
  const roll = rng.next()
  let cumulative = 0
  for (const [slot, weight] of MOOD_SLOT_WEIGHTS) {
    cumulative += weight
    if (roll < cumulative) return slot
  }
  return MOOD_SLOT.okay
}

export const moodWordForSlot = (locale: SupportedLocale, slot: MoodSlot): string => {
  const key = MOOD_WORD_KEY_BY_SLOT[slot]
  return key === undefined ? '' : dictionaries[locale][key]
}
