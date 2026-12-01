import {
  detectMercuryStation,
  getSignWindow,
  getTransitSnapshot,
  planetStationsInWindow,
  selectDominantSkyAspect,
  type PlanetKey,
  type SkyAspectFamily,
  type SkyAspectName,
  type SkyAspectPlanet,
} from '@tides/astro'
import { ZODIAC_ORDER } from '../weekly-horoscope/astro-geometry'
import { findWeeklyLunation } from '../weekly-horoscope/find-weekly-lunation'
import type { ZodiacSign } from '../weekly-horoscope/types'

export type SkyElement = 'fire' | 'earth' | 'air' | 'water'

export type WeeklySkySnapshot = {
  weekKey: string
  sunSign: ZodiacSign
  sunElement: SkyElement
  sunIngress: {
    planet: 'sun' | 'mercury' | 'venus' | 'mars'
    sign: ZodiacSign
    at: string
  } | null
  lunation: {
    event: 'new-moon' | 'full-moon'
    sign: ZodiacSign
    isEclipse: boolean
  } | null
  aspect: {
    a: SkyAspectPlanet
    b: SkyAspectPlanet
    type: SkyAspectName
    family: SkyAspectFamily
  } | null
  station: { planet: 'mercury'; kind: 'retrograde' | 'direct' } | null
}

type IngressPlanet = 'sun' | 'mercury' | 'venus' | 'mars'

const WEEK_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const MS_PER_DAY = 24 * 60 * 60 * 1000
const WEEK_DAYS = 7
const ANCHOR_HOUR_MS = 12 * 60 * 60 * 1000
const INGRESS_PLANETS: readonly IngressPlanet[] = [
  'sun',
  'mars',
  'venus',
  'mercury',
]
const POST_INGRESS_PROBE_MS = 90 * 60 * 1000
const ELEMENT_BY_INDEX: readonly SkyElement[] = ['fire', 'earth', 'air', 'water']

const toZodiacSign = (value: string): ZodiacSign | null =>
  ZODIAC_ORDER.find((sign) => sign === value) ?? null

const elementOf = (sign: ZodiacSign): SkyElement =>
  ELEMENT_BY_INDEX[ZODIAC_ORDER.indexOf(sign) % 4] ?? 'fire'

const parseMondayStart = (weekKey: string): Date => {
  if (!WEEK_KEY_PATTERN.test(weekKey)) {
    throw new Error(`Invalid week key: ${weekKey}`)
  }
  const start = new Date(`${weekKey}T00:00:00Z`)
  if (
    Number.isNaN(start.getTime()) ||
    start.toISOString().slice(0, 10) !== weekKey
  ) {
    throw new Error(`Invalid week key: ${weekKey}`)
  }
  if (start.getUTCDay() !== 1) {
    throw new Error(`Week key is not a Monday: ${weekKey}`)
  }
  return start
}

const signAt = (planet: PlanetKey, at: Date): ZodiacSign | null => {
  const position = getTransitSnapshot(at)?.positions[planet]
  return position ? toZodiacSign(position.sign) : null
}

const ingressOf = (
  planet: IngressPlanet,
  anchor: Date,
  start: Date,
  end: Date,
): WeeklySkySnapshot['sunIngress'] => {
  const currentSign = signAt(planet, anchor)
  if (currentSign === null) return null
  const { windowStart, windowEnd } = getSignWindow(planet, anchor)
  const startMs = start.getTime()
  const endMs = end.getTime()
  if (windowStart !== null) {
    const at = new Date(windowStart)
    if (at.getTime() >= startMs && at.getTime() < endMs) {
      return { planet, sign: currentSign, at: at.toISOString() }
    }
  }
  if (windowEnd !== null) {
    const at = new Date(windowEnd)
    if (at.getTime() >= startMs && at.getTime() < endMs) {
      const enteredSign = signAt(
        planet,
        new Date(at.getTime() + POST_INGRESS_PROBE_MS),
      )
      if (enteredSign === null) return null
      return { planet, sign: enteredSign, at: at.toISOString() }
    }
  }
  return null
}

const findIngress = (
  anchor: Date,
  start: Date,
  end: Date,
): WeeklySkySnapshot['sunIngress'] => {
  for (const planet of INGRESS_PLANETS) {
    const ingress = ingressOf(planet, anchor, start, end)
    if (ingress !== null) return ingress
  }
  return null
}

const findMercuryStation = (
  start: Date,
  end: Date,
): WeeklySkySnapshot['station'] => {
  if (!planetStationsInWindow('mercury', start, end)) return null
  for (let day = 0; day < WEEK_DAYS; day++) {
    const phase = detectMercuryStation(
      new Date(start.getTime() + day * MS_PER_DAY + ANCHOR_HOUR_MS),
    )
    if (phase === 'stationing-rx') {
      return { planet: 'mercury', kind: 'retrograde' }
    }
    if (phase === 'stationing-direct') {
      return { planet: 'mercury', kind: 'direct' }
    }
  }
  return null
}

const signOfLongitude = (absLongitude: number): ZodiacSign | null =>
  ZODIAC_ORDER[Math.floor((((absLongitude % 360) + 360) % 360) / 30)] ?? null

export const buildWeeklySkySnapshot = (weekKey: string): WeeklySkySnapshot => {
  const start = parseMondayStart(weekKey)
  const end = new Date(start.getTime() + WEEK_DAYS * MS_PER_DAY)
  const anchor = new Date(start.getTime() + ANCHOR_HOUR_MS)

  const sunSign = signAt('sun', anchor)
  if (sunSign === null) {
    throw new Error(`No sun position for week: ${weekKey}`)
  }

  const weeklyLunation = findWeeklyLunation(start, end)
  const lunationSign = weeklyLunation
    ? signOfLongitude(weeklyLunation.absLongitude)
    : null
  const dominantAspect = selectDominantSkyAspect(start, end)

  return {
    weekKey,
    sunSign,
    sunElement: elementOf(sunSign),
    sunIngress: findIngress(anchor, start, end),
    lunation:
      weeklyLunation && lunationSign
        ? {
            event: weeklyLunation.event,
            sign: lunationSign,
            isEclipse: weeklyLunation.isEclipse,
          }
        : null,
    aspect: dominantAspect
      ? {
          a: dominantAspect.planetA,
          b: dominantAspect.planetB,
          type: dominantAspect.aspect,
          family: dominantAspect.aspectFamily,
        }
      : null,
    station: findMercuryStation(start, end),
  }
}
