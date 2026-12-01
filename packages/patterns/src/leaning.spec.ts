import { describe, expect, it } from 'vitest'
import { detectLeaning, LEANING_FAMILIES, LEANING_GATES } from './leaning'
import { GATES } from './gates'
import type { PatternDay, PatternInput, PatternWeather } from './types'

const weather = (overrides: Partial<PatternWeather>): PatternWeather => ({
  temperatureC: 18,
  apparentTemperatureC: 18,
  pressureHpa: 1013,
  humidityPct: 55,
  cloudCoverPct: 40,
  windSpeedMs: 3,
  uvIndexMax: 4,
  precipitationMm: 0,
  weatherCode: 1,
  isDay: true,
  ...overrides,
})

const dayKey = (index: number): string => {
  const date = new Date(Date.UTC(2026, 0, 1 + index))
  return date.toISOString().slice(0, 10)
}

const day = (index: number, intensity: number, w: PatternWeather | null): PatternDay => ({
  localDayKey: dayKey(index),
  intensity,
  moodSlot: null,
  weather: w,
  moonPhaseAngle: null,
  moonIlluminationPct: null,
  moonSign: null,
  natalMoonContact: null,
})

const inputOf = (days: PatternDay[]): PatternInput => ({
  days,
  tier: 'free',
  manifestVersion: 1,
  seed: 'user:cycle',
})

/**
 * Eighteen days, six per tertile arm: the coldest six at intensity 1, the
 * warmest six at intensity 4, the middle six between. Median gap 3, well over
 * the floor, with warmth the only variable that moves.
 */
const warmthLeaningDays = (): PatternDay[] =>
  Array.from({ length: 18 }, (_, index) => {
    const intensity = index < 6 ? 1 : index < 12 ? 2 : 4
    return day(index, intensity, weather({ temperatureC: 5 + index, apparentTemperatureC: 5 + index }))
  })

describe('[detectLeaning]', () => {
  it('Given a window where the warmest days ran hotter in intensity, should lean higher on warmth', () => {
    const verdict = detectLeaning(inputOf(warmthLeaningDays()))

    expect(verdict).toMatchObject({
      templateId: 'leaning-warmth',
      variable: 'warmth',
      direction: 'higher',
      medianGap: 3,
      armSize: 6,
    })
  })

  it('Given the same window with the intensities inverted, should lean lower on warmth', () => {
    const days = warmthLeaningDays().map((d, index) =>
      index < 6 ? { ...d, intensity: 4 } : index < 12 ? d : { ...d, intensity: 1 },
    )

    expect(detectLeaning(inputOf(days))).toMatchObject({ direction: 'lower', medianGap: -3 })
  })

  it('Given a window under fifteen weather days, should say nothing — five per arm is the floor that binds', () => {
    const days = warmthLeaningDays().slice(0, 14)

    expect(days.length).toBeGreaterThan(LEANING_GATES.minEntries)
    expect(detectLeaning(inputOf(days))).toBeNull()
  })

  it('Given arms below five days each, should say nothing even though the entry floor is cleared', () => {
    const days = Array.from({ length: 14 }, (_, index) =>
      day(index, index < 7 ? 1 : 5, weather({ temperatureC: 5 + index, apparentTemperatureC: 5 + index })),
    )

    expect(days.length).toBeGreaterThanOrEqual(LEANING_GATES.minEntries)
    expect(Math.floor(days.length / 3)).toBeLessThan(LEANING_GATES.minPerArm)
    expect(detectLeaning(inputOf(days))).toBeNull()
  })

  it('Given weather coverage under the shared floor, should say nothing however wide the gap and however full the arms', () => {
    const days = Array.from({ length: 30 }, (_, index) => {
      const bearing = index < 15
      const intensity = !bearing ? 3 : index < 5 ? 1 : index < 10 ? 3 : 5
      return day(
        index,
        intensity,
        bearing ? weather({ temperatureC: 5 + index, apparentTemperatureC: 5 + index }) : null,
      )
    })
    const coverage = days.filter((d) => d.weather !== null).length / days.length

    expect(coverage).toBeLessThan(GATES.weatherCoverageMin)
    expect(Math.floor(15 / 3)).toBeGreaterThanOrEqual(LEANING_GATES.minPerArm)
    expect(detectLeaning(inputOf(days))).toBeNull()
  })

  it('Given a median gap below the floor but not zero, should say nothing', () => {
    const days = warmthLeaningDays().map((d, index) => ({ ...d, intensity: index < 3 ? 1 : 2 }))
    const verdict = detectLeaning(inputOf(days))

    expect(verdict).toBeNull()
  })

  it('Given a variable whose tertiles do not separate, should say nothing rather than name a dry day rainy', () => {
    const days = Array.from({ length: 18 }, (_, index) =>
      day(index, index < 12 ? 1 : 5, weather({ precipitationMm: 0, temperatureC: 18, apparentTemperatureC: 18 })),
    )

    expect(detectLeaning(inputOf(days))).toBeNull()
  })

  it('Given two families that both clear the floor, should serve the wider gap even when it is not the first family evaluated', () => {
    const warmthRank = (index: number): number => {
      if ([0, 1, 2, 6, 7, 8].includes(index)) return 10 + index
      if ([3, 4, 5, 15, 16, 17].includes(index)) return 80 + index
      return 40 + index
    }
    const days = Array.from({ length: 18 }, (_, index) => {
      const intensity = index < 6 ? 1 : index < 12 ? 3 : 5
      return day(
        index,
        intensity,
        weather({
          temperatureC: warmthRank(index),
          apparentTemperatureC: warmthRank(index),
          cloudCoverPct: index,
        }),
      )
    })

    const verdict = detectLeaning(inputOf(days))

    expect(verdict?.templateId).toBe('leaning-cloud')
    expect(verdict?.medianGap).toBe(4)
  })

  it('Given the eligible set, should exclude the two families the copy pass ruled out', () => {
    expect(LEANING_FAMILIES.map((family) => family.templateId)).toEqual([
      'leaning-warmth',
      'leaning-humidity',
      'leaning-rain',
      'leaning-cloud',
    ])
  })

  it('Given the same window twice, should return the same verdict — the split is ordered, never sampled', () => {
    const first = detectLeaning(inputOf(warmthLeaningDays()))
    const second = detectLeaning(inputOf(warmthLeaningDays().reverse()))

    expect(second).toEqual(first)
  })

  it('Given the shared coverage gate, should read it from GATES rather than carry its own copy', () => {
    expect(LEANING_GATES.weatherCoverageMin).toBe(GATES.weatherCoverageMin)
  })
})
