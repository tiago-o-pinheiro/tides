
import type { PhaseName } from '@tides/astro'
import { dictionaries, SUPPORTED_LOCALES, type TranslationKey } from '@tides/translations'

type MoodIdx = 0 | 1 | 2 | 3 | 4

export const MOON_PHASE_KEY: Record<PhaseName, TranslationKey> = {
  new: 'moon.new',
  waxingCrescent: 'moon.waxing-crescent',
  firstQuarter: 'moon.first-quarter',
  waxingGibbous: 'moon.waxing-gibbous',
  full: 'moon.full',
  waningGibbous: 'moon.waning-gibbous',
  thirdQuarter: 'moon.third-quarter',
  waningCrescent: 'moon.waning-crescent',
}

export const isPhaseName = (value: string): value is PhaseName =>
  value in MOON_PHASE_KEY

export type SignName =
  | 'Aries'
  | 'Taurus'
  | 'Gemini'
  | 'Cancer'
  | 'Leo'
  | 'Virgo'
  | 'Libra'
  | 'Scorpio'
  | 'Sagittarius'
  | 'Capricorn'
  | 'Aquarius'
  | 'Pisces'

export const SIGN_ORDER: readonly SignName[] = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
]

export const SIGN_KEY: Record<SignName, TranslationKey> = {
  Aries: 'astro.sign.aries',
  Taurus: 'astro.sign.taurus',
  Gemini: 'astro.sign.gemini',
  Cancer: 'astro.sign.cancer',
  Leo: 'astro.sign.leo',
  Virgo: 'astro.sign.virgo',
  Libra: 'astro.sign.libra',
  Scorpio: 'astro.sign.scorpio',
  Sagittarius: 'astro.sign.sagittarius',
  Capricorn: 'astro.sign.capricorn',
  Aquarius: 'astro.sign.aquarius',
  Pisces: 'astro.sign.pisces',
}

export const isSignName = (value: string): value is SignName =>
  value in SIGN_KEY

export const MOOD_WORD_COLOR_IDX: readonly MoodIdx[] = [4, 3, 2, 0, 1]

export const MOOD_WORD_KEYS: readonly TranslationKey[] = [
  'today.mood.0',
  'today.mood.1',
  'today.mood.2',
  'today.mood.3',
  'today.mood.4',
] as const

const MOOD_WORD_INDEX_BY_DESCRIPTOR: ReadonlyMap<string, MoodIdx> = (() => {
  const map = new Map<string, MoodIdx>()
  MOOD_WORD_KEYS.forEach((key, idx) => {
    for (const locale of SUPPORTED_LOCALES) {
      const word = dictionaries[locale][key]
      if (typeof word === 'string' && word.length > 0) {
        if (!map.has(word)) map.set(word, idx as MoodIdx)
      }
    }
  })
  return map
})()

export const LEGACY_MOOD_WORD_INDEX: ReadonlyMap<string, MoodIdx> = new Map<
  string,
  MoodIdx
>([
  ['en calma', 1],
  ['calmat', 1],
  ['em paz', 1],
  ['light', 1],
  ['leve', 1],
  ['hazy', 2],
  ['difuso', 2],
  ['emboirat', 2],
  ['calm', 2],
  ['tranquilo', 2],
  ['agitado', 3],
  ['a mil', 3],
  ['weighed down', 4],
  ['denso', 4],
  ['feixuc', 4],
  ['pesado', 4],
  ['low', 4],
  ['apagado', 4],
  ['moix', 4],
  ['pra baixo', 4],
])

export const moodWordIndexFromDescriptor = (
  descriptor: string | undefined,
): MoodIdx | null => {
  if (descriptor === undefined || descriptor.length === 0) return null
  return (
    MOOD_WORD_INDEX_BY_DESCRIPTOR.get(descriptor) ??
    LEGACY_MOOD_WORD_INDEX.get(descriptor) ??
    null
  )
}

export const INTENSITY_KEYS: readonly TranslationKey[] = [
  'entry.intensity.0',
  'entry.intensity.1',
  'entry.intensity.2',
  'entry.intensity.3',
  'entry.intensity.4',
] as const
