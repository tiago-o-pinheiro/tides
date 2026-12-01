import { describe, expect, it } from 'vitest'
import { assessWindow } from '../gates'
import { spearman } from '@tides/awareness-engine'
import { PRE_4B_TUNING } from './gate-sets'
import { buildNullPopulation, ENTRY_BANDS, buildNullUser } from './null-users'
import { REAL_WEATHER } from './weather-series'

describe('[REAL_WEATHER]', () => {
  it('Given the committed fixture, should hold complete daily series for every city', () => {
    expect(REAL_WEATHER.cities.length).toBeGreaterThanOrEqual(10)
    for (const city of REAL_WEATHER.cities) {
      expect(city.temperatureC).toHaveLength(REAL_WEATHER.dayCount)
      expect(city.pressureHpa).toHaveLength(REAL_WEATHER.dayCount)
      expect(city.uvIndexMax).toHaveLength(REAL_WEATHER.dayCount)
    }
  })

  it('Given real weather rather than synthetic draws, should be strongly autocorrelated day to day', () => {
    const temperatures = REAL_WEATHER.cities[0]!.temperatureC.filter(
      (value): value is number => value !== null,
    )
    const lag1 = spearman(temperatures.slice(0, -1), temperatures.slice(1))
    expect(lag1).not.toBeNull()
    expect(lag1!).toBeGreaterThan(0.7)
  })
})

describe('[buildNullUser]', () => {
  const user = buildNullUser({
    id: 'spec-user',
    band: ENTRY_BANDS[3]!,
    cityIndex: 0,
    windowStartIndex: 0,
    tier: 'full',
    nullMethod: 'circular-shift',
  })

  it('Given a band, should land the entry count inside it', () => {
    expect(user.entryCount).toBeGreaterThanOrEqual(ENTRY_BANDS[3]!.min)
    expect(user.entryCount).toBeLessThanOrEqual(ENTRY_BANDS[3]!.max)
  })

  it('Given the density and coverage gates, should build a window the engine will accept', () => {
    const window = assessWindow(user.input.days, PRE_4B_TUNING.gates)
    expect(window.dark).toBe(false)
    expect(window.weatherSuppressed).toBe(false)
    expect(window.spanDays).toBe(user.spanDays)
  })

  it('Given the same spec, should be reproducible', () => {
    const twin = buildNullUser({
      id: 'spec-user',
      band: ENTRY_BANDS[3]!,
      cityIndex: 0,
      windowStartIndex: 0,
      tier: 'full',
      nullMethod: 'circular-shift',
    })
    expect(twin.input.days).toEqual(user.input.days)
  })

  it('Given a null construction, should leave no mood-weather association to find', () => {
    const paired = user.input.days.flatMap((day) =>
      typeof day.weather?.temperatureC === 'number'
        ? [{ temperatureC: day.weather.temperatureC, intensity: day.intensity }]
        : [],
    )
    const rho = spearman(
      paired.map((pair) => pair.temperatureC),
      paired.map((pair) => pair.intensity),
    )
    expect(Math.abs(rho ?? 1)).toBeLessThan(PRE_4B_TUNING.floors.rho)
  })
})

describe('[buildNullPopulation]', () => {
  it('Given a band restriction, should build only from those bands', () => {
    const users = buildNullPopulation({
      usersPerBand: 3,
      nullMethod: 'shuffle',
      bands: [ENTRY_BANDS[0]!],
    })
    expect(users).toHaveLength(3)
    expect(new Set(users.map((user) => user.band))).toEqual(new Set([ENTRY_BANDS[0]!.label]))
  })

  it('Given a population, should spread users across distinct real weather windows', () => {
    const users = buildNullPopulation({ usersPerBand: 40, nullMethod: 'shuffle' })
    expect(new Set(users.map((user) => user.weatherWindowId)).size).toBeGreaterThan(10)
  })
})
