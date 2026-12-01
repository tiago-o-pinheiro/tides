import type { PlanetKey } from './types'
import { getTransitSnapshot } from './get-transit-snapshot'
import { absLongitudeFromSky } from './detect-station'

export type SkyAspectName =
  | 'conjunction'
  | 'sextile'
  | 'square'
  | 'trine'
  | 'opposition'

export type SkyAspectFamily = 'meeting' | 'flow' | 'tension'

export type SkyAspectPlanet = 'sun' | 'mercury' | 'venus' | 'mars'

export type ExactSkyAspect = {
  instant: Date
  planetA: SkyAspectPlanet
  planetB: SkyAspectPlanet
  aspect: SkyAspectName
  aspectFamily: SkyAspectFamily
}

const ASPECT_ANGLE: Record<SkyAspectName, number> = {
  conjunction: 0,
  sextile: 60,
  square: 90,
  trine: 120,
  opposition: 180,
}

const ASPECT_FAMILY: Record<SkyAspectName, SkyAspectFamily> = {
  conjunction: 'meeting',
  sextile: 'flow',
  trine: 'flow',
  square: 'tension',
  opposition: 'tension',
}

const ASPECT_PRECEDENCE: Record<SkyAspectName, number> = {
  conjunction: 0,
  opposition: 1,
  square: 2,
  trine: 3,
  sextile: 4,
}

const PLANET_SLOWNESS: Record<SkyAspectPlanet, number> = {
  sun: 0,
  mercury: 1,
  venus: 2,
  mars: 3,
}

const ALL_MAJORS: readonly SkyAspectName[] = [
  'conjunction',
  'sextile',
  'square',
  'trine',
  'opposition',
] as const

type AllowedPair = {
  a: SkyAspectPlanet
  b: SkyAspectPlanet
  aspects: readonly SkyAspectName[]
}

const ALLOWED_PAIRS: readonly AllowedPair[] = [
  { a: 'sun', b: 'mercury', aspects: ['conjunction'] },
  { a: 'sun', b: 'venus', aspects: ['conjunction'] },
  { a: 'mercury', b: 'venus', aspects: ['conjunction', 'sextile'] },
  { a: 'sun', b: 'mars', aspects: ALL_MAJORS },
  { a: 'mercury', b: 'mars', aspects: ALL_MAJORS },
  { a: 'venus', b: 'mars', aspects: ALL_MAJORS },
] as const

const HOUR_MS = 60 * 60 * 1000
const BISECT_TOLERANCE_MS = HOUR_MS
const WRAP_GUARD_DEG = 180

const reduceSigned = (deg: number): number => ((deg + 540) % 360) - 180

const absLongitudeAt = (planet: PlanetKey, at: Date): number | null => {
  const snap = getTransitSnapshot(at)
  if (!snap) return null
  const pos = snap.positions[planet]
  if (!pos) return null
  return absLongitudeFromSky(pos.sign, pos.degree)
}

type HourlySample = {
  time: number
  longitudes: Partial<Record<SkyAspectPlanet, number>>
}

const SKY_ASPECT_PLANETS: readonly SkyAspectPlanet[] = [
  'sun',
  'mercury',
  'venus',
  'mars',
] as const

const sampleHourly = (start: Date, end: Date): HourlySample[] => {
  const samples: HourlySample[] = []
  const startMs = start.getTime()
  const endMs = end.getTime()
  const steps = Math.ceil((endMs - startMs) / HOUR_MS)
  for (let i = 0; i <= steps; i++) {
    const time = Math.min(startMs + i * HOUR_MS, endMs)
    const snap = getTransitSnapshot(new Date(time))
    const longitudes: Partial<Record<SkyAspectPlanet, number>> = {}
    if (snap) {
      for (const planet of SKY_ASPECT_PLANETS) {
        const pos = snap.positions[planet]
        if (pos) {
          const lon = absLongitudeFromSky(pos.sign, pos.degree)
          if (lon !== null) longitudes[planet] = lon
        }
      }
    }
    samples.push({ time, longitudes })
  }
  return samples
}

const bisectExact = (
  a: SkyAspectPlanet,
  b: SkyAspectPlanet,
  offset: number,
  loTime: number,
  loValue: number,
  hiTime: number,
): Date => {
  let lo = loTime
  let hi = hiTime
  let loVal = loValue
  while (hi - lo > BISECT_TOLERANCE_MS) {
    const mid = lo + Math.floor((hi - lo) / 2)
    const lonA = absLongitudeAt(a, new Date(mid))
    const lonB = absLongitudeAt(b, new Date(mid))
    if (lonA === null || lonB === null) return new Date(mid)
    const midVal = reduceSigned(lonA - lonB - offset)
    if (midVal * loVal < 0) {
      hi = mid
    } else {
      lo = mid
      loVal = midVal
    }
  }
  return new Date(lo + Math.floor((hi - lo) / 2))
}

const findCrossingForOffset = (
  a: SkyAspectPlanet,
  b: SkyAspectPlanet,
  offset: number,
  samples: HourlySample[],
  startMs: number,
  endMs: number,
): Date | null => {
  let previous: { time: number; value: number } | null = null
  for (const sample of samples) {
    const lonA = sample.longitudes[a]
    const lonB = sample.longitudes[b]
    if (lonA === undefined || lonB === undefined) {
      previous = null
      continue
    }
    const value = reduceSigned(lonA - lonB - offset)
    if (previous !== null) {
      const crossesZero = previous.value * value < 0
      const isRealCrossing =
        crossesZero && Math.abs(previous.value - value) < WRAP_GUARD_DEG
      if (isRealCrossing) {
        const instant = bisectExact(a, b, offset, previous.time, previous.value, sample.time)
        const t = instant.getTime()
        if (t >= startMs && t < endMs) return instant
      }
    }
    previous = { time: sample.time, value }
  }
  return null
}

const offsetsForAspect = (aspect: SkyAspectName): number[] => {
  const angle = ASPECT_ANGLE[aspect]
  if (angle === 0 || angle === 180) return [angle]
  return [angle, -angle]
}

export const compareAspects = (x: ExactSkyAspect, y: ExactSkyAspect): number => {
  const xMax = Math.max(PLANET_SLOWNESS[x.planetA], PLANET_SLOWNESS[x.planetB])
  const yMax = Math.max(PLANET_SLOWNESS[y.planetA], PLANET_SLOWNESS[y.planetB])
  if (xMax !== yMax) return yMax - xMax
  return ASPECT_PRECEDENCE[x.aspect] - ASPECT_PRECEDENCE[y.aspect]
}

const orderBySlowness = (
  a: SkyAspectPlanet,
  b: SkyAspectPlanet,
): [SkyAspectPlanet, SkyAspectPlanet] =>
  PLANET_SLOWNESS[a] >= PLANET_SLOWNESS[b] ? [a, b] : [b, a]

export const findExactSkyAspectsInWindow = (
  start: Date,
  end: Date,
): ExactSkyAspect[] => {
  const startMs = start.getTime()
  const endMs = end.getTime()
  if (!(endMs > startMs)) return []
  const samples = sampleHourly(start, end)
  const found: ExactSkyAspect[] = []
  for (const pair of ALLOWED_PAIRS) {
    for (const aspect of pair.aspects) {
      for (const offset of offsetsForAspect(aspect)) {
        const instant = findCrossingForOffset(pair.a, pair.b, offset, samples, startMs, endMs)
        if (instant !== null) {
          const [planetA, planetB] = orderBySlowness(pair.a, pair.b)
          found.push({
            instant,
            planetA,
            planetB,
            aspect,
            aspectFamily: ASPECT_FAMILY[aspect],
          })
        }
      }
    }
  }
  return found
}

export const selectDominantSkyAspect = (
  start: Date,
  end: Date,
): ExactSkyAspect | null => {
  const aspects = findExactSkyAspectsInWindow(start, end)
  if (aspects.length === 0) return null
  return [...aspects].sort(compareAspects)[0]!
}
