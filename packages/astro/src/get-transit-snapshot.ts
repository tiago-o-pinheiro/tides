import { Origin, Horoscope } from 'circular-natal-horoscope-js'
import type { PlanetKey } from './types'

export type TransitPosition = {
  sign: string
  degree: number
}

export type TransitSnapshot = {
  capturedAt: string
  positions: Record<PlanetKey, TransitPosition>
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
] as const

const isFiniteNum = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v)

type LibBody = {
  Sign?: { label?: string }
  ChartPosition?: { Ecliptic?: { DecimalDegrees?: number } }
}

const readBody = (
  bodies: Record<string, unknown>,
  key: PlanetKey,
): TransitPosition | null => {
  const raw = bodies[key]
  if (!raw || typeof raw !== 'object') return null
  const body = raw as LibBody
  const sign = body.Sign?.label
  const eclipticDeg = body.ChartPosition?.Ecliptic?.DecimalDegrees
  if (typeof sign !== 'string' || sign.length === 0) return null
  if (!isFiniteNum(eclipticDeg)) return null
  const degree = ((eclipticDeg % 30) + 30) % 30
  return { sign, degree }
}

const MINUTE_MS = 60 * 1000
const SNAPSHOT_CACHE_MAX = 512
const snapshotCache = new Map<number, TransitSnapshot | null>()

const readCache = (key: number): TransitSnapshot | null | undefined => {
  if (!snapshotCache.has(key)) return undefined
  const value = snapshotCache.get(key) ?? null
  snapshotCache.delete(key)
  snapshotCache.set(key, value)
  return value
}

const writeCache = (key: number, value: TransitSnapshot | null): void => {
  snapshotCache.set(key, value)
  if (snapshotCache.size > SNAPSHOT_CACHE_MAX) {
    const oldest = snapshotCache.keys().next().value
    if (oldest !== undefined) snapshotCache.delete(oldest)
  }
}

export const getTransitSnapshot = (date: Date): TransitSnapshot | null => {
  const cacheKey = Math.floor(date.getTime() / MINUTE_MS)
  const cached = readCache(cacheKey)
  if (cached !== undefined) return cached

  const value = computeTransitSnapshot(date)
  writeCache(cacheKey, value)
  return value
}

const computeTransitSnapshot = (date: Date): TransitSnapshot | null => {
  const origin = new Origin({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth(),
    date: date.getUTCDate(),
    hour: date.getUTCHours(),
    minute: date.getUTCMinutes(),
    latitude: 0,
    longitude: 0,
  })

  const horoscope = new Horoscope({
    origin,
    houseSystem: 'whole-sign',
    zodiac: 'tropical',
    aspectPoints: [],
    aspectWithPoints: [],
    aspectTypes: [],
  })

  const bodiesAny = (horoscope as { CelestialBodies?: unknown }).CelestialBodies
  if (!bodiesAny || typeof bodiesAny !== 'object') return null
  const bodies = bodiesAny as Record<string, unknown>

  const positions: Partial<Record<PlanetKey, TransitPosition>> = {}
  for (const key of PLANET_KEYS) {
    const pos = readBody(bodies, key)
    if (pos) positions[key] = pos
  }

  if (Object.keys(positions).length === 0) return null

  return {
    capturedAt: date.toISOString(),
    positions: positions as Record<PlanetKey, TransitPosition>,
  }
}
