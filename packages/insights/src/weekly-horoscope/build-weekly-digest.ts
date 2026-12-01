import {
  detectMercuryStation,
  getTransitSnapshot,
  getWeeklyTransits,
  isFullNatalChart,
  type NatalChart,
  type PlanetKey,
} from '@tides/astro'
import {
  absLongitudeFromSign,
  angularDistance,
  signFromAbsLongitude,
} from './astro-geometry'
import { findWeeklyLunation, type WeeklyLunation } from './find-weekly-lunation'
import {
  applyCaps,
  makeComparator,
  passesGate,
  type CandidateWithStationing,
} from './ranking'
import { themeToken } from './theme-token'
import type {
  AngleKey,
  HoroscopeLunation,
  HoroscopeNatalTarget,
  HoroscopeTransit,
  HouseNumber,
  WeeklyHoroscopeDigest,
  ZodiacSign,
} from './types'

export type Tier = 'full' | 'half' | 'minimal'

export type BuildWeeklyDigestInput = {
  natalChart: NatalChart | null
  weekStart: Date
  weekEnd: Date
}

const LUNATION_HIT_ORB = 3
const HIT_TARGET_PLANETS: readonly PlanetKey[] = [
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
] as const
const ANGLE_KEYS: readonly AngleKey[] = ['asc', 'mc', 'dsc', 'ic'] as const
const ANGLE_HOUSE: Record<AngleKey, HouseNumber> = {
  asc: 1,
  mc: 10,
  dsc: 7,
  ic: 4,
}

const resolveSunSign = (weekStart: Date): ZodiacSign => {
  const snap = getTransitSnapshot(weekStart)
  const sun = snap?.positions.sun
  const lon = sun ? absLongitudeFromSign(sun.sign, sun.degree) : null
  if (lon === null) {
    console.warn('[buildWeeklyDigest] could not resolve Sun sign; defaulting to Aries')
    return 'Aries'
  }
  return signFromAbsLongitude(lon)
}

const natalTargetLongitude = (
  chart: NatalChart,
  target: HoroscopeNatalTarget,
): number | null => {
  if (target.kind === 'planet') {
    const pos = chart.positions[target.key]
    return pos ? absLongitudeFromSign(pos.sign, pos.degreeInSign) : null
  }
  const angle = chart.angles?.[target.key]
  return angle ? absLongitudeFromSign(angle.sign, angle.degreeInSign) : null
}

const houseForTarget = (
  chart: NatalChart,
  target: HoroscopeNatalTarget,
): HouseNumber | null => {
  if (target.kind === 'angle') return ANGLE_HOUSE[target.key]
  const house = chart.positions[target.key]?.house
  if (typeof house !== 'number' || !Number.isInteger(house)) return null
  if (house < 1 || house > 12) return null
  return house as HouseNumber
}

const toHoroscopeTransit = (
  candidate: CandidateWithStationing,
  chart: NatalChart,
): HoroscopeTransit => {
  const transit: HoroscopeTransit = {
    transitPlanet: candidate.transitPlanet,
    natalTarget: candidate.natalTarget,
    aspectType: candidate.aspectType,
    phase: candidate.phase,
    peaksThisWeek: candidate.peaksThisWeek,
    exactDate: candidate.exactAt,
    tightness: candidate.tightness,
    themeToken: themeToken(
      candidate.transitPlanet,
      candidate.natalTarget,
      candidate.aspectType,
    ),
  }
  const house = houseForTarget(chart, candidate.natalTarget)
  if (house !== null) transit.house = house
  return transit
}

const buildTransits = (
  chart: NatalChart,
  weekStart: Date,
  weekEnd: Date,
): HoroscopeTransit[] => {
  const candidates = getWeeklyTransits({
    natalChart: chart,
    start: weekStart,
    end: weekEnd,
  }) as CandidateWithStationing[]

  const gated = candidates.filter(passesGate)
  gated.sort(makeComparator(weekStart.getTime()))
  const selected = applyCaps(gated)
  return selected.map((c) => toHoroscopeTransit(c, chart))
}

const computeHitsNatal = (
  chart: NatalChart,
  lunationLon: number,
): HoroscopeLunation['hitsNatal'] => {
  const targets: HoroscopeNatalTarget[] = HIT_TARGET_PLANETS.map((key) => ({
    kind: 'planet',
    key,
  }))
  if (chart.angles) {
    for (const key of ANGLE_KEYS) targets.push({ kind: 'angle', key })
  }

  let best: { target: PlanetKey | AngleKey; orb: number } | undefined
  for (const target of targets) {
    if (target.kind === 'planet' && chart.cuspUncertainBodies.includes(target.key)) {
      continue
    }
    const lon = natalTargetLongitude(chart, target)
    if (lon === null) continue
    const orb = angularDistance(lunationLon, lon)
    if (orb <= LUNATION_HIT_ORB && (best === undefined || orb < best.orb)) {
      best = { target: target.key, orb }
    }
  }
  return best
}

const composeLunation = (
  raw: WeeklyLunation,
  chart: NatalChart,
): HoroscopeLunation => {
  const hitsNatal = computeHitsNatal(chart, raw.absLongitude)
  const lunation: HoroscopeLunation = {
    kind: raw.event === 'new-moon' ? 'new' : 'full',
    isEclipse: raw.isEclipse,
    sign: signFromAbsLongitude(raw.absLongitude),
    exactDate: raw.dateUTC,
    isHeadline: hitsNatal !== undefined,
  }
  if (hitsNatal !== undefined) lunation.hitsNatal = hitsNatal
  return lunation
}

export const buildWeeklyDigest = (
  input: BuildWeeklyDigestInput,
): WeeklyHoroscopeDigest => {
  const { natalChart, weekStart, weekEnd } = input
  if (!isFullNatalChart(natalChart)) {
    throw new Error('A complete full natal chart is required for a weekly horoscope.')
  }

  const transits = buildTransits(natalChart, weekStart, weekEnd)

  const rawLunation = findWeeklyLunation(weekStart, weekEnd)
  const lunation =
    rawLunation !== null ? composeLunation(rawLunation, natalChart) : null

  const mercuryPhase = detectMercuryStation(weekStart)
  const mercuryStation = mercuryPhase !== null ? { phase: mercuryPhase } : null

  return {
    tier: 'full',
    weekStart: weekStart.toISOString(),
    weekEnd: weekEnd.toISOString(),
    sunSeason: { sign: resolveSunSign(weekStart) },
    transits,
    lunation,
    mercuryStation,
    cuspUncertainBodies: [],
  }
}
