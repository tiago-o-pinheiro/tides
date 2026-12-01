import type { AspectType, PlanetKey } from '@tides/astro'
import type {
  HoroscopeAngleKey as AngleKey,
  HoroscopeNatalTarget,
  HouseNumber,
  WeeklyHoroscopeDigest,
  WeeklyZodiacSign as ZodiacSign,
} from '@tides/insights'
import type { SupportedLocale } from '@tides/translations'
import type { AiInsightResult } from './parse-ai-json'
import { ANGLE_PHRASE } from './build-horoscope-prompt'
import {
  HOROSCOPE_LEXICON,
  type HoroscopeLexicon,
  type LexiconTermList,
} from './horoscope-lexicon'
import { buildTermRegExp, containsTerm, firstPresentTerm } from './lexicon-term-match'

export type ValidateHoroscopeInput = {
  output: AiInsightResult
  digest: WeeklyHoroscopeDigest
  locale: SupportedLocale
}

export type HoroscopeValidation = {
  ok: boolean
  violations: string[]
}

type AllowedGeometry = {
  planets: Set<PlanetKey>
  signs: Set<ZodiacSign>
  aspects: Set<AspectType>
  houses: Set<HouseNumber>
}

const ANGLE_KEYS: readonly AngleKey[] = ['asc', 'mc', 'dsc', 'ic']

const isAngleKey = (key: PlanetKey | AngleKey): key is AngleKey =>
  (ANGLE_KEYS as readonly string[]).includes(key)

const addNatalTarget = (target: HoroscopeNatalTarget, allowed: AllowedGeometry): void => {
  if (target.kind !== 'angle') allowed.planets.add(target.key)
}

const computeAllowedGeometry = (digest: WeeklyHoroscopeDigest): AllowedGeometry => {
  const allowed: AllowedGeometry = {
    planets: new Set<PlanetKey>(),
    signs: new Set<ZodiacSign>(),
    aspects: new Set<AspectType>(),
    houses: new Set<HouseNumber>(),
  }

  allowed.planets.add('sun')
  allowed.signs.add(digest.sunSeason.sign)

  for (const transit of digest.transits) {
    allowed.planets.add(transit.transitPlanet)
    addNatalTarget(transit.natalTarget, allowed)
    allowed.aspects.add(transit.aspectType)
    if (transit.house !== undefined) allowed.houses.add(transit.house)
  }

  if (digest.lunation) {
    allowed.planets.add('moon')
    allowed.signs.add(digest.lunation.sign)
    const hit = digest.lunation.hitsNatal
    if (hit && !isAngleKey(hit.target)) allowed.planets.add(hit.target)
  }

  if (digest.mercuryStation) allowed.planets.add('mercury')

  return allowed
}

const computeDigestAngles = (digest: WeeklyHoroscopeDigest): Set<AngleKey> => {
  const angles = new Set<AngleKey>()
  for (const transit of digest.transits) {
    if (transit.natalTarget.kind === 'angle') angles.add(transit.natalTarget.key)
  }
  const hit = digest.lunation?.hitsNatal
  if (hit && isAngleKey(hit.target)) angles.add(hit.target)
  return angles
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
const HOUSE_KEYS: readonly HouseNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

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
        `${categoryLabel} "${found}" (${String(key)}) is not present in this week's digest`,
      )
    }
  }
}

const scanAngleNames = (
  text: string,
  angleTerms: Record<AngleKey, LexiconTermList>,
  digestAngles: ReadonlySet<AngleKey>,
  violations: string[],
): void => {
  for (const key of ANGLE_KEYS) {
    const found = firstPresentTerm(text, angleTerms[key])
    if (!found) continue
    const phrasing = digestAngles.has(key) ? ` ("${ANGLE_PHRASE[key]}")` : ''
    violations.push(
      `angle name "${found}" is never printed — render the angle as its life-domain phrasing${phrasing}`,
    )
  }
}

const collectBodyTerms = (
  lexicon: HoroscopeLexicon,
  excludePlanets: ReadonlySet<PlanetKey>,
): LexiconTermList => [
  ...Object.entries(lexicon.planets)
    .filter(([key]) => !excludePlanets.has(key as PlanetKey))
    .flatMap(([, terms]) => terms),
  ...Object.values(lexicon.signs).flat(),
  ...Object.values(lexicon.angles).flat(),
]

const NATAL_MARKER_WINDOW = 24

const findNatalContactClaim = (
  text: string,
  lexicon: HoroscopeLexicon,
  excludePlanets: ReadonlySet<PlanetKey>,
): string | null => {
  const lower = text.toLowerCase()
  const bodyTerms = collectBodyTerms(lexicon, excludePlanets)
  for (const marker of lexicon.natalMarkers) {
    const pattern = buildTermRegExp(marker, 'giu')
    for (const match of lower.matchAll(pattern)) {
      const start = match.index ?? 0
      const window = lower.slice(start, start + marker.length + NATAL_MARKER_WINDOW)
      const body = bodyTerms.find((term) => containsTerm(window, term))
      if (body) return window.trim()
    }
  }
  return null
}

export const validateHoroscopeOutput = (
  input: ValidateHoroscopeInput,
): HoroscopeValidation => {
  const lexicon = HOROSCOPE_LEXICON[input.locale]
  const text = `${input.output.title}\n${input.output.body}`
  const allowed = computeAllowedGeometry(input.digest)
  const violations: string[] = []

  scanCategory(text, PLANET_KEYS, lexicon.planets, allowed.planets, 'planet', violations)
  scanCategory(text, SIGN_KEYS, lexicon.signs, allowed.signs, 'sign', violations)
  scanCategory(text, ASPECT_KEYS, lexicon.aspects, allowed.aspects, 'aspect', violations)
  scanAngleNames(text, lexicon.angles, computeDigestAngles(input.digest), violations)
  scanCategory(text, HOUSE_KEYS, lexicon.houses, allowed.houses, 'house', violations)

  const headlineTransit = input.digest.transits[0]
  if (headlineTransit) {
    const headlineAspectTerms = lexicon.aspects[headlineTransit.aspectType]
    if (!firstPresentTerm(text, headlineAspectTerms)) {
      violations.push(
        `headline transit aspect "${headlineTransit.aspectType}" is never named — the week's most significant contact (tightest orb) must name its aspect once so an informed reader can't mistake it for a different one`,
      )
    }
  }

  if (input.digest.tier === 'minimal') {
    const collectivelyAllowed = new Set<PlanetKey>(['sun'])
    if (input.digest.lunation) collectivelyAllowed.add('moon')
    if (input.digest.mercuryStation) collectivelyAllowed.add('mercury')
    const claim = findNatalContactClaim(text, lexicon, collectivelyAllowed)
    if (claim) {
      violations.push(
        `minimal tier forbids natal-transit claims, but the output reads as one: "${claim}"`,
      )
    }
  }

  return { ok: violations.length === 0, violations }
}
