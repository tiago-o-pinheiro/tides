import type { PhaseName, PlanetKey } from '@tides/astro'
import type { TranslationKey } from '@tides/translations'
import type { SignGlyph } from '@tides/ui'
import { isSignName, type SignName } from '../../tides.layout'

export type Element = 'fire' | 'earth' | 'air' | 'water'

export type SunMoonRelationship =
  | 'same-sign'
  | 'same-element'
  | 'compatible'
  | 'tension'

export type NatalInsightPlanet =
  | 'mercury'
  | 'venus'
  | 'mars'
  | 'jupiter'
  | 'saturn'

const SIGN_SLUG: Record<SignName, SignGlyph> = {
  Aries: 'aries',
  Taurus: 'taurus',
  Gemini: 'gemini',
  Cancer: 'cancer',
  Leo: 'leo',
  Virgo: 'virgo',
  Libra: 'libra',
  Scorpio: 'scorpio',
  Sagittarius: 'sagittarius',
  Capricorn: 'capricorn',
  Aquarius: 'aquarius',
  Pisces: 'pisces',
}

export const signGlyphFor = (sign: SignName): SignGlyph => SIGN_SLUG[sign]

export const MODERN_CHART_RULER: Readonly<Record<SignName, PlanetKey>> = {
  Aries: 'mars',
  Taurus: 'venus',
  Gemini: 'mercury',
  Cancer: 'moon',
  Leo: 'sun',
  Virgo: 'mercury',
  Libra: 'venus',
  Scorpio: 'pluto',
  Sagittarius: 'jupiter',
  Capricorn: 'saturn',
  Aquarius: 'uranus',
  Pisces: 'neptune',
}

export const chartRulerFor = (sign: SignName): PlanetKey => MODERN_CHART_RULER[sign]

export const planetNameKey = (planet: PlanetKey): TranslationKey =>
  `astro.planet.${planet}` as TranslationKey

const SIGN_ELEMENT: Record<SignName, Element> = {
  Aries: 'fire',
  Leo: 'fire',
  Sagittarius: 'fire',
  Taurus: 'earth',
  Virgo: 'earth',
  Capricorn: 'earth',
  Gemini: 'air',
  Libra: 'air',
  Aquarius: 'air',
  Cancer: 'water',
  Scorpio: 'water',
  Pisces: 'water',
}

export const toSignName = (raw: string | undefined | null): SignName | null =>
  raw && isSignName(raw) ? raw : null

export const elementOf = (sign: SignName): Element => SIGN_ELEMENT[sign]

export const sunVerbKey = (element: Element): TranslationKey =>
  `tu.natal.scene.sunverb.${element}` as TranslationKey

export const moonPhaseSceneKey = (phase: PhaseName): TranslationKey =>
  `tu.natal.scene.moonphase.${phase}` as TranslationKey

export const onelinerKey = (
  factor: 'sun' | 'moon' | 'asc',
  sign: SignName,
): TranslationKey =>
  `tu.natal.${factor}.${SIGN_SLUG[sign]}.oneliner` as TranslationKey

export const readingKey = (
  factor: 'sun' | 'moon' | 'asc',
  sign: SignName,
): TranslationKey =>
  `tu.natal.${factor}.${SIGN_SLUG[sign]}.reading` as TranslationKey

export const movementKey = (
  factor: 'sun' | 'moon' | 'asc' | NatalInsightPlanet,
): TranslationKey => `you.natal.sky.movement.${factor}` as TranslationKey

export const planetReadingKey = (
  planet: NatalInsightPlanet,
): TranslationKey => `tu.natal.planet.${planet}` as TranslationKey

export const signToneKey = (sign: SignName): TranslationKey =>
  `tu.natal.sign-tone.${SIGN_SLUG[sign]}` as TranslationKey

export const bridgeKey = (relationship: SunMoonRelationship): TranslationKey =>
  `tu.natal.bridge.${relationship}` as TranslationKey

export const weekdayKey = (dayIndex: number): TranslationKey =>
  `tu.natal.scene.weekday.${dayIndex}` as TranslationKey

const COMPATIBLE: ReadonlySet<string> = new Set([
  'fire|air',
  'air|fire',
  'earth|water',
  'water|earth',
])

export const sunMoonRelationship = (
  sunSign: SignName,
  moonSign: SignName,
): SunMoonRelationship => {
  if (sunSign === moonSign) return 'same-sign'
  const sunElement = SIGN_ELEMENT[sunSign]
  const moonElement = SIGN_ELEMENT[moonSign]
  if (sunElement === moonElement) return 'same-element'
  if (COMPATIBLE.has(`${sunElement}|${moonElement}`)) return 'compatible'
  return 'tension'
}

const ZODIAC_ORDER: readonly SignName[] = [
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

export const cuspNeighbour = (
  sign: SignName,
  degreeInSign: number,
): SignName => {
  const idx = ZODIAC_ORDER.indexOf(sign)
  const neighbourIdx = degreeInSign < 15 ? (idx + 11) % 12 : (idx + 1) % 12
  return ZODIAC_ORDER[neighbourIdx] ?? sign
}
