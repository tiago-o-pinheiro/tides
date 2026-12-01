import { Origin, Horoscope } from 'circular-natal-horoscope-js'
import type { SkySnapshot } from './types'
import { moonPhaseFromLongitudes } from './moon-phase'

const MINUTE_MS = 60 * 1000
const SKY_CACHE_MAX = 512
const skyCache = new Map<number, SkySnapshot>()

const readCache = (key: number): SkySnapshot | undefined => {
  if (!skyCache.has(key)) return undefined
  const value = skyCache.get(key) as SkySnapshot
  skyCache.delete(key)
  skyCache.set(key, value)
  return value
}

const freezeSnapshot = (value: SkySnapshot): SkySnapshot => {
  Object.freeze(value.moonPhase)
  Object.freeze(value.sun)
  Object.freeze(value.moon)
  return Object.freeze(value)
}

const writeCache = (key: number, value: SkySnapshot): void => {
  skyCache.set(key, freezeSnapshot(value))
  if (skyCache.size > SKY_CACHE_MAX) {
    const oldest = skyCache.keys().next().value
    if (oldest !== undefined) skyCache.delete(oldest)
  }
}

export const getSky = (date: Date): SkySnapshot => {
  const cacheKey = Math.floor(date.getTime() / MINUTE_MS)
  const cached = readCache(cacheKey)
  if (cached !== undefined) return cached

  const value = computeSky(date)
  writeCache(cacheKey, value)
  return value
}

const computeSky = (date: Date): SkySnapshot => {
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

  const isFiniteNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

  const horoscopeAny = horoscope as { CelestialBodies?: unknown }
  if (!horoscopeAny.CelestialBodies || typeof horoscopeAny.CelestialBodies !== 'object') {
    console.warn('[astro] getSky: horoscope.CelestialBodies is missing', {
      horoscopeKeys: Object.keys(horoscope as object),
    })
    return {
      moonPhase: { phase: 'new', illumination: 0, age: 0, waxing: true },
      sun: {},
      moon: {},
      degraded: true,
    }
  }

  const bodies = horoscopeAny.CelestialBodies as {
    sun: { ChartPosition: { Ecliptic: { DecimalDegrees: number } }; Sign: { label?: string } }
    moon: { ChartPosition: { Ecliptic: { DecimalDegrees: number } }; Sign: { label?: string } }
  }

  const sunLon = bodies.sun?.ChartPosition?.Ecliptic?.DecimalDegrees
  const moonLon = bodies.moon?.ChartPosition?.Ecliptic?.DecimalDegrees

  if (!isFiniteNum(sunLon) || !isFiniteNum(moonLon)) {
    console.warn('[astro] getSky: lib returned non-finite Sun/Moon longitudes', {
      sunLon,
      moonLon,
      bodiesKeys: bodies && typeof bodies === 'object' ? Object.keys(bodies) : null,
    })
    return {
      moonPhase: { phase: 'new', illumination: 0, age: 0, waxing: true },
      sun: {},
      moon: {},
      degraded: true,
    }
  }

  const moonPhase = moonPhaseFromLongitudes(sunLon, moonLon)

  const sunSign = bodies.sun.Sign?.label
  const moonSign = bodies.moon.Sign?.label

  const moonField: SkySnapshot['moon'] = { lon: moonLon }
  if (moonSign) moonField.sign = moonSign

  return {
    moonPhase,
    sun: sunSign ? { sign: sunSign } : {},
    moon: moonField,
  }
}
