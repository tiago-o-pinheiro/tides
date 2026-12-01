import { createSeededRng, type SeededRng } from '@tides/patterns'
import { Models } from '@tides/models'
import {
  DESCRIPTORS,
  REFLECTIONS,
  STATION_WEIGHTS,
  type Locale,
  type Station,
} from './seed-journey-content'
import { pickMoodSlot, type MoodSlot } from './seed-mood-slot'

const { MOOD_INTENSITY } = Models

export const ENTRY_PROBABILITY = 0.6

export interface SeedWeather {
  temperatureC: number
  apparentTemperatureC: number
  weatherCode: number
  cloudCoverPct: number
  precipitationMm: number
  humidityPct: number
  pressureHpa: number
  windSpeedMs: number
  isDay: boolean
  uvIndexMax: number
}

export interface JourneyDay {
  localDayKey: string
  station: Station
  intensity: Models.MoodIntensity
  moodSlot: MoodSlot
  descriptor: string
  reflection: string
  capturedAt: Date
  weather: SeedWeather
}

const pickStation = (rng: SeededRng): Station => {
  const roll = rng.next()
  let cumulative = 0
  for (const [station, weight] of STATION_WEIGHTS) {
    cumulative += weight
    if (roll < cumulative) return station
  }
  return 'steady'
}

const pickFrom = <T,>(rng: SeededRng, pool: readonly T[]): T => {
  const value = pool[rng.nextInt(pool.length)]
  if (value === undefined) throw new Error('pickFrom called with empty pool')
  return value
}

const randIn = (rng: SeededRng, min: number, max: number, decimals = 1): number => {
  const value = min + rng.next() * (max - min)
  const factor = 10 ** decimals
  return Math.round(value * factor) / factor
}

const capturedAtFor = (rng: SeededRng, localDayKey: string): Date => {
  const hour = 18 + rng.nextInt(5)
  const minute = rng.nextInt(60)
  return new Date(
    `${localDayKey}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00.000Z`,
  )
}

const weatherFor = (rng: SeededRng, capturedAt: Date): SeedWeather => {
  const month = capturedAt.getUTCMonth()
  const warm = month >= 4 && month <= 9
  const temperatureC = warm ? randIn(rng, 18, 32) : randIn(rng, 4, 17)
  const cloudCoverPct = Math.round(randIn(rng, 0, 100, 0))
  const precipitationMm = cloudCoverPct > 60 ? randIn(rng, 0, 8, 1) : 0
  const weatherCode =
    precipitationMm > 0 ? pickFrom(rng, [51, 53, 61, 63, 80]) : pickFrom(rng, [0, 1, 2, 3])
  return {
    temperatureC,
    apparentTemperatureC: Math.round((temperatureC + randIn(rng, -2, 2)) * 10) / 10,
    weatherCode,
    cloudCoverPct,
    precipitationMm,
    humidityPct: Math.round(randIn(rng, 35, 95, 0)),
    pressureHpa: randIn(rng, 995, 1030),
    windSpeedMs: randIn(rng, 0.5, 9),
    isDay: false,
    uvIndexMax: warm ? randIn(rng, 4, 9) : randIn(rng, 0, 4),
  }
}

export const journeyDayRng = (userId: string, localDayKey: string): SeededRng =>
  createSeededRng(`seed-journey:${userId}:${localDayKey}`)

export const buildJourneyDay = (
  userId: string,
  localDayKey: string,
  locale: Locale,
): JourneyDay | null => {
  const rng = journeyDayRng(userId, localDayKey)
  if (rng.next() > ENTRY_PROBABILITY) return null

  const station = pickStation(rng)
  const moodSlot = pickMoodSlot(rng)
  const reflection = pickFrom(rng, REFLECTIONS[locale][station])
  const capturedAt = capturedAtFor(rng, localDayKey)

  return {
    localDayKey,
    station,
    intensity: MOOD_INTENSITY[station],
    moodSlot,
    descriptor: DESCRIPTORS[locale][station],
    reflection,
    capturedAt,
    weather: weatherFor(rng, capturedAt),
  }
}

export const buildJourneyDays = (
  userId: string,
  localDayKeys: readonly string[],
  locale: Locale,
): JourneyDay[] =>
  localDayKeys
    .map((localDayKey) => buildJourneyDay(userId, localDayKey, locale))
    .filter((day): day is JourneyDay => day !== null)
