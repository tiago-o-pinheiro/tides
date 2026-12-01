import type { LagFrame, PatternDay, PatternTier } from './types'
import { weatherCodeFamily } from './weather-code-family'

export const MANIFEST_VERSION = 1 as const

export type TestKind = 'spearman' | 'oneway' | 'circular'

export interface ManifestEntry {
  templateId: string
  variable: string
  tier: PatternTier
  testKind: TestKind
  lagFrame: LagFrame
  lunar: boolean
  weather: boolean
  referenceCell?: string
  extract: (day: PatternDay, prevDay: PatternDay | null, nextDay: PatternDay | null) => number | string | null
}

export const TEST_MANIFEST: readonly ManifestEntry[] = [
  {
    templateId: 'pattern-warmth',
    variable: 'warmth',
    tier: 'core',
    testKind: 'spearman',
    lagFrame: 'same-day',
    lunar: false,
    weather: true,
    extract: (day) => (day.weather ? day.weather.temperatureC ?? day.weather.apparentTemperatureC : null),
  },
  {
    templateId: 'pattern-pressure',
    variable: 'pressure',
    tier: 'core',
    testKind: 'spearman',
    lagFrame: 'same-day',
    lunar: false,
    weather: true,
    extract: (day) => day.weather?.pressureHpa ?? null,
  },
  {
    templateId: 'pattern-humidity',
    variable: 'humidity',
    tier: 'core',
    testKind: 'spearman',
    lagFrame: 'same-day',
    lunar: false,
    weather: true,
    extract: (day) => day.weather?.humidityPct ?? null,
  },
  {
    templateId: 'pattern-cloud',
    variable: 'cloud',
    tier: 'core',
    testKind: 'spearman',
    lagFrame: 'same-day',
    lunar: false,
    weather: true,
    extract: (day) => day.weather?.cloudCoverPct ?? null,
  },
  {
    templateId: 'pattern-wind',
    variable: 'wind',
    tier: 'core',
    testKind: 'spearman',
    lagFrame: 'same-day',
    lunar: false,
    weather: true,
    extract: (day) => day.weather?.windSpeedMs ?? null,
  },
  {
    templateId: 'pattern-rain',
    variable: 'rain',
    tier: 'core',
    testKind: 'spearman',
    lagFrame: 'same-day',
    lunar: false,
    weather: true,
    extract: (day) => day.weather?.precipitationMm ?? null,
  },
  {
    templateId: 'pattern-bright',
    variable: 'bright',
    tier: 'core',
    testKind: 'spearman',
    lagFrame: 'same-day',
    lunar: false,
    weather: true,
    extract: (day) => day.weather?.uvIndexMax ?? null,
  },
  {
    templateId: 'pattern-daylight',
    variable: 'daylight',
    tier: 'core',
    testKind: 'oneway',
    lagFrame: 'same-day',
    lunar: false,
    weather: true,
    referenceCell: 'night',
    extract: (day) =>
      day.weather === null || day.weather.isDay === null ? null : day.weather.isDay ? 'day' : 'night',
  },
  {
    templateId: 'pattern-weather-kind',
    variable: 'weather-kind',
    tier: 'core',
    testKind: 'oneway',
    lagFrame: 'same-day',
    lunar: false,
    weather: true,
    extract: (day) =>
      day.weather?.weatherCode == null ? null : weatherCodeFamily(day.weather.weatherCode),
  },
  {
    templateId: 'pattern-moon-phase',
    variable: 'moon-phase',
    tier: 'core',
    testKind: 'circular',
    lagFrame: 'same-day',
    lunar: true,
    weather: false,
    extract: (day) => day.moonPhaseAngle,
  },
  {
    templateId: 'pattern-pressure-fall',
    variable: 'pressure-fall',
    tier: 'premium',
    testKind: 'spearman',
    lagFrame: 'trend',
    lunar: false,
    weather: true,
    extract: (day, prevDay) =>
      day.weather?.pressureHpa != null && prevDay?.weather?.pressureHpa != null
        ? prevDay.weather.pressureHpa - day.weather.pressureHpa
        : null,
  },
  {
    templateId: 'pattern-rain-lead',
    variable: 'rain-lead',
    tier: 'premium',
    testKind: 'spearman',
    lagFrame: 'day-before',
    lunar: false,
    weather: true,
    extract: (_day, _prevDay, nextDay) => nextDay?.weather?.precipitationMm ?? null,
  },
  {
    templateId: 'pattern-moon-sign',
    variable: 'moon-sign',
    tier: 'astro',
    testKind: 'oneway',
    lagFrame: 'same-day',
    lunar: true,
    weather: false,
    extract: (day) => day.moonSign,
  },
  {
    templateId: 'pattern-natal-moon',
    variable: 'natal-moon',
    tier: 'astro',
    testKind: 'oneway',
    lagFrame: 'same-day',
    lunar: true,
    weather: false,
    referenceCell: 'contact',
    extract: (day) =>
      day.natalMoonContact === null ? null : day.natalMoonContact ? 'contact' : 'no-contact',
  },
]
