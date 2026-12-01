import { darkColors as colors } from '@tides/styleguide'

/**
 * `moodIdx` in the widget payload indexes this list. Order is load-bearing and
 * shared with the sky widget's mood glow — `build-today-orb-svg.spec.ts`
 * cross-checks the two so the lists cannot drift apart.
 */
export const MOOD_ORB_KEYS = ['tide', 'low', 'neutral', 'good', 'great'] as const

export type MoodOrbKey = (typeof MOOD_ORB_KEYS)[number]

export const moodOrbKeyAt = (moodIdx: number): MoodOrbKey | null =>
  MOOD_ORB_KEYS[moodIdx] ?? null

export const moodOrbPalette = (moodIdx: number): (typeof colors.orb)[MoodOrbKey] | null => {
  const key = moodOrbKeyAt(moodIdx)
  return key === null ? null : colors.orb[key]
}
