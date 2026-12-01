import type { PatternDay, PatternInput, PatternWeather } from '../types'
import { createSeededRng, dayKeyToEpochDay, epochDayToDayKey, autocorrelatedMood, breakMoodWeatherLink, type NullMethod } from '@tides/awareness-engine'
import { REAL_WEATHER, type RealWeatherCity } from './weather-series'

const SYNODIC_DAYS = 29.530589
const EPOCH_NEW_MOON_DAY = 19000
const TWO_PI = Math.PI * 2

const MIN_ADHERENCE = 0.55
const MAX_ADHERENCE = 0.98
const MIN_WEATHER_COVERAGE = 0.62
const MAX_TENURE_DAYS = 180

// Six starts per city, spread across the two fetched years so that no two
// windows in the same city overlap by more than a third — enough distinct
// weather histories that the estimate is not an artefact of one climate spell.
const WINDOW_STARTS = [0, 110, 220, 330, 440, 551] as const

export interface EntryBand {
  label: string
  min: number
  max: number
}

export const ENTRY_BANDS: readonly EntryBand[] = [
  { label: '45-59', min: 45, max: 59 },
  { label: '60-74', min: 60, max: 74 },
  { label: '75-89', min: 75, max: 89 },
  { label: '90-119', min: 90, max: 119 },
  { label: '120-180', min: 120, max: 180 },
]

export interface NullUser {
  id: string
  band: string
  cityId: string
  weatherWindowId: string
  tier: 'free' | 'full'
  entryCount: number
  spanDays: number
  weatherCoverage: number
  input: PatternInput
}

const moonPhaseAngle = (epochDay: number): number => {
  const age = (((epochDay - EPOCH_NEW_MOON_DAY) % SYNODIC_DAYS) + SYNODIC_DAYS) % SYNODIC_DAYS
  return (age / SYNODIC_DAYS) * TWO_PI
}

const weatherAt = (city: RealWeatherCity, index: number): PatternWeather | null => {
  const temperatureC = city.temperatureC[index]
  const apparentTemperatureC = city.apparentTemperatureC[index]
  const pressureHpa = city.pressureHpa[index]
  const humidityPct = city.humidityPct[index]
  const cloudCoverPct = city.cloudCoverPct[index]
  const windSpeedMs = city.windSpeedMs[index]
  const uvIndexMax = city.uvIndexMax[index]
  const isDayRaw = city.isDay[index]
  if (
    temperatureC == null ||
    apparentTemperatureC == null ||
    pressureHpa == null ||
    humidityPct == null ||
    cloudCoverPct == null ||
    windSpeedMs == null ||
    uvIndexMax == null
  ) {
    return null
  }
  return {
    temperatureC,
    apparentTemperatureC,
    pressureHpa,
    humidityPct,
    cloudCoverPct,
    windSpeedMs,
    uvIndexMax,
    precipitationMm: city.precipitationMm[index] ?? null,
    weatherCode: city.weatherCode[index] ?? null,
    isDay: isDayRaw == null ? null : isDayRaw === 1,
  }
}

const pickDistinct = (count: number, ceiling: number, rng: { nextInt: (n: number) => number }): number[] => {
  const pool = Array.from({ length: ceiling }, (_, i) => i)
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = rng.nextInt(i + 1)
    const swap = pool[i]!
    pool[i] = pool[j]!
    pool[j] = swap
  }
  return pool.slice(0, count)
}

export interface NullUserSpec {
  id: string
  band: EntryBand
  cityIndex: number
  windowStartIndex: number
  tier: 'free' | 'full'
  nullMethod: NullMethod
}

export const buildNullUser = (spec: NullUserSpec): NullUser => {
  const rng = createSeededRng(`null-user:${spec.id}`)
  const city = REAL_WEATHER.cities[spec.cityIndex % REAL_WEATHER.cities.length]!

  const entryCount = spec.band.min + rng.nextInt(spec.band.max - spec.band.min + 1)
  const minAdherence = Math.max(MIN_ADHERENCE, entryCount / MAX_TENURE_DAYS)
  const adherence = minAdherence + rng.next() * Math.max(0, MAX_ADHERENCE - minAdherence)
  const spanDays = Math.min(MAX_TENURE_DAYS, Math.max(entryCount, Math.round(entryCount / adherence)))

  const startIndex = Math.min(spec.windowStartIndex, REAL_WEATHER.dayCount - spanDays)
  const startEpochDay = dayKeyToEpochDay(REAL_WEATHER.startDayKey) + startIndex

  const interiorPicks = new Set(pickDistinct(Math.max(0, entryCount - 2), Math.max(0, spanDays - 2), rng))
  const offsets: number[] = [0]
  for (let offset = 1; offset < spanDays - 1; offset += 1) if (interiorPicks.has(offset - 1)) offsets.push(offset)
  if (spanDays > 1) offsets.push(spanDays - 1)

  const weatherCoverage = MIN_WEATHER_COVERAGE + rng.next() * (1 - MIN_WEATHER_COVERAGE)
  const weatherlessCount = Math.round(offsets.length * (1 - weatherCoverage))
  const weatherless = new Set(pickDistinct(weatherlessCount, offsets.length, rng))

  const latentMood = autocorrelatedMood(spanDays, rng)
  const observedMood = offsets.map((offset) => latentMood[offset]!)
  const nullMood = breakMoodWeatherLink(observedMood, spec.nullMethod, rng)

  const days: PatternDay[] = offsets.map((offset, position) => {
    const epochDay = startEpochDay + offset
    return {
      localDayKey: epochDayToDayKey(epochDay),
      intensity: nullMood[position]!,
      moodSlot: null,
      weather: weatherless.has(position) ? null : weatherAt(city, startIndex + offset),
      moonPhaseAngle: moonPhaseAngle(epochDay),
      moonIlluminationPct: null,
      moonSign: null,
      natalMoonContact: null,
    }
  })

  return {
    id: spec.id,
    band: spec.band.label,
    cityId: city.id,
    weatherWindowId: `${city.id}:${startIndex}`,
    tier: spec.tier,
    entryCount: days.length,
    spanDays,
    weatherCoverage: days.filter((day) => day.weather !== null).length / days.length,
    input: {
      days,
      tier: spec.tier,
      manifestVersion: 1,
      seed: `null-sim:${spec.id}`,
      astrologyEnabled: false,
    },
  }
}

export interface NullPopulationOptions {
  usersPerBand: number
  nullMethod: NullMethod
  bands?: readonly EntryBand[]
}

export const buildNullPopulation = (options: NullPopulationOptions): NullUser[] => {
  const users: NullUser[] = []
  for (const band of options.bands ?? ENTRY_BANDS) {
    for (let i = 0; i < options.usersPerBand; i += 1) {
      users.push(
        buildNullUser({
          id: `${options.nullMethod}:${band.label}:${i}`,
          band,
          cityIndex: i % REAL_WEATHER.cities.length,
          windowStartIndex: WINDOW_STARTS[Math.floor(i / REAL_WEATHER.cities.length) % WINDOW_STARTS.length]!,
          tier: i % 2 === 0 ? 'free' : 'full',
          nullMethod: options.nullMethod,
        }),
      )
    }
  }
  return users
}
