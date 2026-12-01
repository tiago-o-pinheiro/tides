import type { PhaseName, PlanetKey } from './types'
import { getTransitSnapshot } from './get-transit-snapshot'
import { getSignWindow } from './get-sign-window'
import { findLunationInstant } from './find-lunation-instant'
import { sunMoonDelta } from './sun-moon-delta'
import { isEclipseLunation } from './eclipse-lunation'
import { moonPhaseFromLongitudes } from './moon-phase'
import { absLongitudeFromSky } from './detect-station'
import {
  computeVelocities,
  findStations,
  samplePlanetDaily,
  type Station,
} from './detect-station'
import {
  civilDayWindow,
  isWithinWindow,
  type CivilDayWindow,
} from './local-civil-day'
import {
  selectDominantSkyAspect,
  type SkyAspectFamily,
  type SkyAspectName,
  type SkyAspectPlanet,
} from './sky-aspect'

export type InnerIngressPlanet = 'mercury' | 'venus' | 'mars'

export type SkyEvent =
  | { family: 'lunation'; instant: string; event: 'new' | 'full'; moonSign: string; isEclipse: boolean }
  | { family: 'mercury-station'; instant: string; direction: 'rx' | 'direct'; sign: string }
  | { family: 'sun-ingress'; instant: string; sign: string }
  | { family: 'quarter-moon'; instant: string; quarter: 'first' | 'last'; moonSign: string }
  | { family: 'inner-planet-ingress'; instant: string; planet: InnerIngressPlanet; sign: string }
  | { family: 'moon-ingress'; instant: string; sign: string }
  | {
      family: 'sky-aspect'
      instant: string
      planetA: SkyAspectPlanet
      planetB: SkyAspectPlanet
      aspect: SkyAspectName
      aspectFamily: SkyAspectFamily
    }
  | { family: 'moon-passage'; sign: string; tide: 'waxing' | 'waning'; phase: PhaseName }

export type SkyEventSelection = {
  dayKey: string
  timeZone: string
  event: SkyEvent
}

const ONE_HOUR_MS = 60 * 60 * 1000
const FIFTEEN_MINUTES_MS = 15 * 60 * 1000
const MS_PER_DAY = 24 * 60 * 60 * 1000
const STATION_MARGIN_DAYS = 3
const INGRESS_EPSILON_BUFFER_MS = 30 * 60 * 1000

const signAt = (planet: PlanetKey, at: Date): string | null => {
  const snap = getTransitSnapshot(at)
  if (!snap) return null
  return snap.positions[planet]?.sign ?? null
}

const SYZYGY_WRAP_GUARD_DEG = 180

const syzygyWithinWindow = (window: CivilDayWindow, offsetDeg: number): boolean => {
  const atStart = sunMoonDelta(window.start, offsetDeg)
  const atEnd = sunMoonDelta(window.end, offsetDeg)
  if (atStart === null || atEnd === null) return true
  if (atStart === atEnd) return false
  return atStart * atEnd <= 0 && Math.abs(atStart - atEnd) < SYZYGY_WRAP_GUARD_DEG
}

const evaluateLunation = (window: CivilDayWindow): SkyEvent | null => {
  const candidates: Array<{ event: 'new' | 'full'; token: 'new-moon' | 'full-moon'; offset: number }> = [
    { event: 'new', token: 'new-moon', offset: 0 },
    { event: 'full', token: 'full-moon', offset: 180 },
  ]
  for (const candidate of candidates) {
    if (!syzygyWithinWindow(window, candidate.offset)) continue
    const iso = findLunationInstant(window.anchor, candidate.token)
    if (iso === null) continue
    const instant = new Date(iso)
    if (!isWithinWindow(instant, window)) continue
    const moonSign = signAt('moon', instant)
    if (moonSign === null) continue
    return {
      family: 'lunation',
      instant: iso,
      event: candidate.event,
      moonSign,
      isEclipse: isEclipseLunation(candidate.event, instant),
    }
  }
  return null
}

const mercuryStationsInWindow = (window: CivilDayWindow): Station[] => {
  const start = new Date(window.start.getTime() - STATION_MARGIN_DAYS * MS_PER_DAY)
  const end = new Date(window.end.getTime() + STATION_MARGIN_DAYS * MS_PER_DAY)
  const samples = samplePlanetDaily('mercury', start, end)
  if (samples.length < 3) return []
  const stations = findStations(computeVelocities(samples))
  return stations.filter((s) => isWithinWindow(s.at, window))
}

const evaluateMercuryStation = (window: CivilDayWindow): SkyEvent | null => {
  const stations = mercuryStationsInWindow(window)
  const station = stations[0]
  if (!station) return null
  const sign = signAt('mercury', station.at)
  if (sign === null) return null
  return {
    family: 'mercury-station',
    instant: station.at.toISOString(),
    direction: station.kind === 'rx' ? 'rx' : 'direct',
    sign,
  }
}

type Ingress = { instant: Date; enteredSign: string }

const ingressInWindow = (
  planet: PlanetKey,
  window: CivilDayWindow,
  refineToleranceMs?: number,
): Ingress | null => {
  const signAtStart = signAt(planet, window.start)
  const signAtEnd = signAt(planet, window.end)
  if (signAtStart === null || signAtEnd === null) return null
  if (signAtStart === signAtEnd) return null

  const anchorSign = signAt(planet, window.anchor)
  if (anchorSign === null) return null
  const { windowStart, windowEnd } = getSignWindow(
    planet,
    window.anchor,
    refineToleranceMs !== undefined ? { refineToleranceMs } : {},
  )
  if (windowStart !== null) {
    const instant = new Date(windowStart)
    if (isWithinWindow(instant, window)) return { instant, enteredSign: anchorSign }
  }
  if (windowEnd !== null) {
    const instant = new Date(windowEnd)
    if (isWithinWindow(instant, window)) {
      const epsilonMs = (refineToleranceMs ?? ONE_HOUR_MS) + INGRESS_EPSILON_BUFFER_MS
      const enteredSign = signAt(planet, new Date(instant.getTime() + epsilonMs))
      if (enteredSign !== null) return { instant, enteredSign }
    }
  }
  return null
}

const evaluateSunIngress = (window: CivilDayWindow): SkyEvent | null => {
  const ingress = ingressInWindow('sun', window)
  if (ingress === null) return null
  return { family: 'sun-ingress', instant: ingress.instant.toISOString(), sign: ingress.enteredSign }
}

const evaluateQuarterMoon = (window: CivilDayWindow): SkyEvent | null => {
  const candidates: Array<{
    quarter: 'first' | 'last'
    token: 'first-quarter' | 'last-quarter'
    offset: number
  }> = [
    { quarter: 'first', token: 'first-quarter', offset: 90 },
    { quarter: 'last', token: 'last-quarter', offset: 270 },
  ]
  for (const candidate of candidates) {
    if (!syzygyWithinWindow(window, candidate.offset)) continue
    const iso = findLunationInstant(window.anchor, candidate.token)
    if (iso === null) continue
    const instant = new Date(iso)
    if (!isWithinWindow(instant, window)) continue
    const moonSign = signAt('moon', instant)
    if (moonSign === null) continue
    return { family: 'quarter-moon', instant: iso, quarter: candidate.quarter, moonSign }
  }
  return null
}

const INNER_INGRESS_ORDER: readonly InnerIngressPlanet[] = ['mars', 'venus', 'mercury'] as const

const evaluateInnerIngress = (window: CivilDayWindow): SkyEvent | null => {
  for (const planet of INNER_INGRESS_ORDER) {
    const ingress = ingressInWindow(planet, window)
    if (ingress !== null) {
      return {
        family: 'inner-planet-ingress',
        instant: ingress.instant.toISOString(),
        planet,
        sign: ingress.enteredSign,
      }
    }
  }
  return null
}

const evaluateMoonIngress = (window: CivilDayWindow): SkyEvent | null => {
  const ingress = ingressInWindow('moon', window, FIFTEEN_MINUTES_MS)
  if (ingress === null) return null
  return { family: 'moon-ingress', instant: ingress.instant.toISOString(), sign: ingress.enteredSign }
}

const evaluateSkyAspect = (window: CivilDayWindow): SkyEvent | null => {
  const aspect = selectDominantSkyAspect(window.start, window.end)
  if (aspect === null) return null
  return {
    family: 'sky-aspect',
    instant: aspect.instant.toISOString(),
    planetA: aspect.planetA,
    planetB: aspect.planetB,
    aspect: aspect.aspect,
    aspectFamily: aspect.aspectFamily,
  }
}

const evaluateMoonPassage = (window: CivilDayWindow): SkyEvent | null => {
  const snap = getTransitSnapshot(window.anchor)
  const moon = snap?.positions.moon
  const sun = snap?.positions.sun
  if (!moon || !sun) return null
  const moonLon = absLongitudeFromSky(moon.sign, moon.degree)
  const sunLon = absLongitudeFromSky(sun.sign, sun.degree)
  if (moonLon === null || sunLon === null) return null
  const moonPhase = moonPhaseFromLongitudes(sunLon, moonLon)
  return {
    family: 'moon-passage',
    sign: moon.sign,
    tide: moonPhase.waxing ? 'waxing' : 'waning',
    phase: moonPhase.phase,
  }
}

const LADDER: ReadonlyArray<(window: CivilDayWindow) => SkyEvent | null> = [
  evaluateLunation,
  evaluateMercuryStation,
  evaluateSunIngress,
  evaluateQuarterMoon,
  evaluateInnerIngress,
  evaluateMoonIngress,
  evaluateSkyAspect,
]

const eventCache = new Map<string, SkyEventSelection | null>()

const cacheKey = (dayKey: string, timeZone: string): string => `${dayKey}|${timeZone}`

const anticipationCacheKey = (dayKey: string, timeZone: string): string =>
  `anticipation|${dayKey}|${timeZone}`

export const selectDailySkyEvent = (
  dayKey: string,
  timeZone: string,
): SkyEventSelection | null => {
  const key = cacheKey(dayKey, timeZone)
  const cached = eventCache.get(key)
  if (cached !== undefined) return cached

  const window = civilDayWindow(dayKey, timeZone)
  let event: SkyEvent | null = null
  for (const rung of LADDER) {
    event = rung(window)
    if (event !== null) break
  }
  if (event === null) event = evaluateMoonPassage(window)

  const selection: SkyEventSelection | null = event === null ? null : { dayKey, timeZone, event }
  eventCache.set(key, selection)
  return selection
}

export const ANTICIPATION_ELIGIBLE_FAMILIES = [
  'lunation',
  'sun-ingress',
  'inner-planet-ingress',
  'moon-ingress',
] as const

export type AnticipationFamily = (typeof ANTICIPATION_ELIGIBLE_FAMILIES)[number]

const ANTICIPATION_EVALUATORS: Record<
  AnticipationFamily,
  (window: CivilDayWindow) => SkyEvent | null
> = {
  lunation: evaluateLunation,
  'sun-ingress': evaluateSunIngress,
  'inner-planet-ingress': evaluateInnerIngress,
  'moon-ingress': evaluateMoonIngress,
}

const ANTICIPATION_LADDER = ANTICIPATION_ELIGIBLE_FAMILIES.map(
  (family) => ANTICIPATION_EVALUATORS[family],
)

export const selectAnticipationEvent = (
  dayKey: string,
  timeZone: string,
): SkyEventSelection | null => {
  const key = anticipationCacheKey(dayKey, timeZone)
  const cached = eventCache.get(key)
  if (cached !== undefined) return cached

  const window = civilDayWindow(dayKey, timeZone)
  let selection: SkyEventSelection | null = null
  for (const rung of ANTICIPATION_LADDER) {
    const event = rung(window)
    if (event !== null) {
      selection =
        event.family === 'lunation'
          ? { dayKey, timeZone, event: { ...event, isEclipse: false } }
          : { dayKey, timeZone, event }
      break
    }
  }
  eventCache.set(key, selection)
  return selection
}
