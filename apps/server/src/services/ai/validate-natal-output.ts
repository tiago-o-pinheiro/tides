import type { AspectType, PlanetKey } from '@tides/astro'
import type { HoroscopeAngleKey as AngleKey, WeeklyZodiacSign as ZodiacSign } from '@tides/insights'
import type { SupportedLocale } from '@tides/translations'
import type { NatalStorySummary } from './build-natal-prompt'
import type { AiInsightResult } from './parse-ai-json'
import {
  HOROSCOPE_LEXICON,
  type HoroscopeLexicon,
  type LexiconTermList,
} from './horoscope-lexicon'
import { firstPresentTerm } from './lexicon-term-match'

export type ValidateNatalInput = {
  output: AiInsightResult
  summary: NatalStorySummary
  locale: SupportedLocale
}

export type NatalValidation = {
  ok: boolean
  violations: string[]
}

type AllowedGeometry = {
  planets: Set<PlanetKey>
  signs: Set<ZodiacSign>
  aspects: Set<AspectType>
  angles: Set<AngleKey>
}

const PLANET_KEYS: readonly PlanetKey[] = [
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
]
const SIGN_KEYS: readonly ZodiacSign[] = [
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
const ASPECT_KEYS: readonly AspectType[] = [
  'conjunction',
  'sextile',
  'square',
  'trine',
  'opposition',
]
const ANGLE_KEYS: readonly AngleKey[] = ['asc', 'mc', 'dsc', 'ic']

const asSign = (sign: string): ZodiacSign | null =>
  (SIGN_KEYS as readonly string[]).includes(sign) ? (sign as ZodiacSign) : null

const computeAllowedGeometry = (summary: NatalStorySummary): AllowedGeometry => {
  const allowed: AllowedGeometry = {
    planets: new Set<PlanetKey>(['sun', 'moon']),
    signs: new Set<ZodiacSign>(),
    aspects: new Set<AspectType>(),
    angles: new Set<AngleKey>(),
  }

  const sunSign = asSign(summary.sun.sign)
  if (sunSign) allowed.signs.add(sunSign)
  const moonSign = asSign(summary.moon.sign)
  if (moonSign) allowed.signs.add(moonSign)

  if (summary.rising) {
    allowed.angles.add('asc')
    const risingSign = asSign(summary.rising.sign)
    if (risingSign) allowed.signs.add(risingSign)
  }

  for (const aspect of summary.aspects) {
    allowed.planets.add(aspect.a)
    allowed.planets.add(aspect.b)
    allowed.aspects.add(aspect.aspectType)
  }

  return allowed
}

const scanCategory = <Key extends PropertyKey>(
  text: string,
  keys: readonly Key[],
  terms: Record<Key, LexiconTermList>,
  allowed: Set<Key>,
  categoryLabel: string,
  violations: string[],
): void => {
  for (const key of keys) {
    if (allowed.has(key)) continue
    const found = firstPresentTerm(text, terms[key])
    if (found) {
      violations.push(
        `${categoryLabel} "${found}" (${String(key)}) is not present in this reader's natal summary`,
      )
    }
  }
}

export const validateNatalOutput = (input: ValidateNatalInput): NatalValidation => {
  const lexicon: HoroscopeLexicon = HOROSCOPE_LEXICON[input.locale]
  const text = `${input.output.title}\n${input.output.body}`
  const allowed = computeAllowedGeometry(input.summary)
  const violations: string[] = []

  scanCategory(text, PLANET_KEYS, lexicon.planets, allowed.planets, 'planet', violations)
  scanCategory(text, SIGN_KEYS, lexicon.signs, allowed.signs, 'sign', violations)
  scanCategory(text, ASPECT_KEYS, lexicon.aspects, allowed.aspects, 'aspect', violations)
  scanCategory(text, ANGLE_KEYS, lexicon.angles, allowed.angles, 'angle', violations)

  return { ok: violations.length === 0, violations }
}
