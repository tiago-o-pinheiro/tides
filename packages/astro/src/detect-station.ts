import { getTransitSnapshot } from './get-transit-snapshot'
import type { PlanetKey } from './types'

const MS_PER_DAY = 24 * 60 * 60 * 1000

const ZODIAC_ORDER = [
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
] as const

export const absLongitudeFromSky = (
  sign: string,
  degreeInSign: number,
): number | null => {
  const idx = ZODIAC_ORDER.findIndex((s) => s === sign)
  if (idx < 0) return null
  return idx * 30 + degreeInSign
}

export const signedAngularDelta = (a: number, b: number): number => {
  let delta = a - b
  while (delta > 180) delta -= 360
  while (delta < -180) delta += 360
  return delta
}

export type DailySample = {
  date: Date
  longitude: number
}

export type VelocitySample = {
  date: Date
  velocity: number
}

export type StationKind = 'rx' | 'direct'

export type Station = {
  at: Date
  kind: StationKind
}

export const samplePlanetDaily = (
  planet: PlanetKey,
  start: Date,
  end: Date,
): DailySample[] => {
  const samples: DailySample[] = []
  const startMs = start.getTime()
  const endMs = end.getTime()
  if (!(endMs > startMs)) return samples
  const steps = Math.ceil((endMs - startMs) / MS_PER_DAY)
  for (let i = 0; i <= steps; i++) {
    const date = new Date(startMs + i * MS_PER_DAY)
    const snap = getTransitSnapshot(date)
    if (!snap) continue
    const pos = snap.positions[planet]
    if (!pos) continue
    const lon = absLongitudeFromSky(pos.sign, pos.degree)
    if (lon === null) continue
    samples.push({ date, longitude: lon })
  }
  return samples
}

export const computeVelocities = (
  samples: DailySample[],
): VelocitySample[] => {
  const out: VelocitySample[] = []
  for (let i = 1; i < samples.length; i++) {
    const prev = samples[i - 1]!
    const curr = samples[i]!
    const elapsedDays =
      (curr.date.getTime() - prev.date.getTime()) / MS_PER_DAY
    if (elapsedDays <= 0) continue
    const delta = signedAngularDelta(curr.longitude, prev.longitude)
    out.push({ date: curr.date, velocity: delta / elapsedDays })
  }
  return out
}

export const findStations = (velocities: VelocitySample[]): Station[] => {
  const stations: Station[] = []
  for (let i = 1; i < velocities.length; i++) {
    const prev = velocities[i - 1]!
    const curr = velocities[i]!
    if (prev.velocity === 0 || curr.velocity === 0) continue
    const prevDirect = prev.velocity > 0
    const currDirect = curr.velocity > 0
    if (prevDirect === currDirect) continue
    const midMs = (prev.date.getTime() + curr.date.getTime()) / 2
    stations.push({
      at: new Date(midMs),
      kind: currDirect ? 'direct' : 'rx',
    })
  }
  return stations
}

const SLOW_BODIES: ReadonlySet<PlanetKey> = new Set([
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
])

export const isSlowBody = (planet: PlanetKey): boolean =>
  SLOW_BODIES.has(planet)

const STATION_WINDOW_MARGIN_MS = MS_PER_DAY

export const planetStationsInWindow = (
  planet: PlanetKey,
  windowStart: Date,
  windowEnd: Date,
): boolean => {
  const sampleStart = new Date(windowStart.getTime() - STATION_WINDOW_MARGIN_MS)
  const sampleEnd = new Date(windowEnd.getTime() + STATION_WINDOW_MARGIN_MS)
  const samples = samplePlanetDaily(planet, sampleStart, sampleEnd)
  if (samples.length < 3) return false
  const velocities = computeVelocities(samples)
  const stations = findStations(velocities)
  const startMs = windowStart.getTime()
  const endMs = windowEnd.getTime()
  return stations.some(
    (s) => s.at.getTime() >= startMs && s.at.getTime() <= endMs,
  )
}
