import type { AspectType, PlanetKey } from '@tides/astro'
import type { WeeklyTransitCandidate } from '@tides/astro'
import type { HoroscopeNatalTarget } from './types'

export type CandidateWithStationing = WeeklyTransitCandidate & {
  transitStationing?: boolean
}

const SLOW_BODIES: ReadonlySet<PlanetKey> = new Set([
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
])

const FAST_BODIES: ReadonlySet<PlanetKey> = new Set([
  'sun',
  'mercury',
  'venus',
  'mars',
])

const LUMINARIES: ReadonlySet<PlanetKey> = new Set(['sun', 'moon'])
const PERSONAL_PLANETS: ReadonlySet<PlanetKey> = new Set([
  'mercury',
  'venus',
  'mars',
])

type TargetClass = 'angle' | 'luminary' | 'personal' | 'secondary'

export const targetClass = (target: HoroscopeNatalTarget): TargetClass => {
  if (target.kind === 'angle') return 'angle'
  if (LUMINARIES.has(target.key)) return 'luminary'
  if (PERSONAL_PLANETS.has(target.key)) return 'personal'
  return 'secondary'
}

const isImportantTarget = (target: HoroscopeNatalTarget): boolean => {
  const tc = targetClass(target)
  return tc === 'angle' || tc === 'luminary' || tc === 'personal'
}

export const passesGate = (candidate: CandidateWithStationing): boolean => {
  if (candidate.transitPlanet === 'moon') return false
  if (FAST_BODIES.has(candidate.transitPlanet)) {
    return candidate.peaksThisWeek || candidate.tightness <= 1
  }
  if (SLOW_BODIES.has(candidate.transitPlanet)) {
    return (
      candidate.peaksThisWeek ||
      candidate.transitStationing === true ||
      candidate.tightness <= 1
    )
  }
  return false
}

export const band = (candidate: CandidateWithStationing): number => {
  const slow = SLOW_BODIES.has(candidate.transitPlanet)
  const fast = FAST_BODIES.has(candidate.transitPlanet)
  const tc = targetClass(candidate.natalTarget)

  if (slow && isImportantTarget(candidate.natalTarget)) return 5
  if (fast && candidate.peaksThisWeek && (tc === 'angle' || tc === 'luminary')) {
    return 4
  }
  if (fast && candidate.peaksThisWeek && tc === 'personal') return 3
  if (
    fast &&
    !candidate.peaksThisWeek &&
    (tc === 'angle' || tc === 'luminary' || tc === 'personal')
  ) {
    return 3
  }
  if (slow && tc === 'secondary') return 2
  return 1
}

const TARGET_RANK: Record<TargetClass, number> = {
  angle: 3,
  luminary: 3,
  personal: 2,
  secondary: 0,
}

const aspectLoudness = (aspectType: AspectType): number => {
  switch (aspectType) {
    case 'conjunction':
    case 'opposition':
      return 3
    case 'square':
      return 2
    case 'trine':
    case 'sextile':
      return 1
  }
}

const targetToken = (target: HoroscopeNatalTarget): string =>
  target.kind === 'planet' ? `planet:${target.key}` : `angle:${target.key}`

const stableKey = (candidate: CandidateWithStationing): string =>
  `${candidate.transitPlanet}|${targetToken(candidate.natalTarget)}|${candidate.aspectType}`

type TiebreakTuple = readonly [number, number, number, number, number]

const TIEBREAK_DIRECTIONS: TiebreakTuple = [1, -1, -1, -1, 1]

const exactDistanceFromNow = (
  candidate: CandidateWithStationing,
  weekStartMs: number,
): number => {
  if (candidate.exactAt === null) return Number.POSITIVE_INFINITY
  const exactMs = new Date(candidate.exactAt).getTime()
  if (!Number.isFinite(exactMs)) return Number.POSITIVE_INFINITY
  return Math.abs(exactMs - weekStartMs)
}

const tiebreak = (
  candidate: CandidateWithStationing,
  weekStartMs: number,
): TiebreakTuple => [
  candidate.tightness,
  TARGET_RANK[targetClass(candidate.natalTarget)],
  aspectLoudness(candidate.aspectType),
  candidate.peaksThisWeek ? 1 : 0,
  exactDistanceFromNow(candidate, weekStartMs),
]

export const makeComparator =
  (weekStartMs: number) =>
  (a: CandidateWithStationing, b: CandidateWithStationing): number => {
    const bandA = band(a)
    const bandB = band(b)
    if (bandA !== bandB) return bandB - bandA

    const ta = tiebreak(a, weekStartMs)
    const tb = tiebreak(b, weekStartMs)
    for (let i = 0; i < ta.length; i++) {
      if (ta[i] !== tb[i]) return TIEBREAK_DIRECTIONS[i]! * (ta[i]! - tb[i]!)
    }
    const keyA = stableKey(a)
    const keyB = stableKey(b)
    if (keyA < keyB) return -1
    if (keyA > keyB) return 1
    return 0
  }

const SOFT_CAP = 3
const HARD_CAP = 5
const EXTENDED_SLOT_MIN_BAND = 4

export const applyCaps = (
  sorted: CandidateWithStationing[],
): CandidateWithStationing[] => {
  const selected = sorted.slice(0, SOFT_CAP)
  for (let i = SOFT_CAP; i < sorted.length && selected.length < HARD_CAP; i++) {
    const candidate = sorted[i]!
    if (band(candidate) >= EXTENDED_SLOT_MIN_BAND) {
      selected.push(candidate)
    } else {
      break
    }
  }
  return selected
}
