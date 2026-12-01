import { describe, expect, it } from 'vitest'
import { daylightDeltaMinutes, daylightHours, daylightTrend } from './daylight'
import { solarEventsFor } from './solar-events'

const utc = (year: number, monthIndex: number, day: number): Date =>
  new Date(Date.UTC(year, monthIndex, day))

const BARCELONA_LATITUDE = 41.4
const SANTIAGO_LATITUDE = -33.9
const SVALBARD_LATITUDE = 78
const EQUATOR_LATITUDE = 0

const JUNE_SOLSTICE = utc(2026, 5, 21)
const DECEMBER_SOLSTICE = utc(2026, 11, 21)
const NORTHERN_SPRING = utc(2026, 2, 15)
const NORTHERN_AUTUMN = utc(2026, 8, 15)

const everyDayOf2026 = (): Date[] =>
  Array.from({ length: 365 }, (_, index) => utc(2026, 0, 1 + index))

const EQUATOR_DAY_HOURS = 12 + 7 / 60
const ONE_MINUTE_HOURS = 1 / 60

const NON_POLAR_CITIES = [
  { name: 'Barcelona', latitude: 41.3874, longitude: 2.1686 },
  { name: 'São Paulo', latitude: -23.5505, longitude: -46.6333 },
  { name: 'Manaus', latitude: -3.119, longitude: -60.0217 },
  { name: 'Oslo', latitude: 59.9139, longitude: 10.7522 },
] as const

describe('[daylightHours]', () => {
  it('Given the equator, should hold about twelve hours and seven minutes, steady within a minute, on every day of the year', () => {
    for (const day of everyDayOf2026()) {
      expect(Math.abs(daylightHours(day, EQUATOR_LATITUDE) - EQUATOR_DAY_HOURS)).toBeLessThan(
        ONE_MINUTE_HOURS,
      )
    }
  })

  it('Given a non-polar city, should agree with the displayed sunrise-to-sunset span within half a minute', () => {
    for (const { latitude, longitude } of NON_POLAR_CITIES) {
      for (const day of everyDayOf2026()) {
        const events = solarEventsFor(day, latitude, longitude)
        const minutes = daylightHours(events.solarNoonAt, latitude) * 60
        expect(Math.abs(minutes - events.daylightMinutes)).toBeLessThan(0.5)
      }
    }
  })

  it('Given a polar latitude at the June solstice, should saturate to twenty-four hours', () => {
    expect(daylightHours(JUNE_SOLSTICE, SVALBARD_LATITUDE)).toBe(24)
  })

  it('Given a polar latitude at the December solstice, should saturate to zero hours', () => {
    expect(daylightHours(DECEMBER_SOLSTICE, SVALBARD_LATITUDE)).toBe(0)
  })

  it('Given latitudes past both poles across the whole year, should stay a real number within zero and twenty-four', () => {
    for (const latitude of [-90, -80, -66.6, 0, 66.6, 80, 90]) {
      for (const day of everyDayOf2026()) {
        const hours = daylightHours(day, latitude)
        expect(Number.isNaN(hours)).toBe(false)
        expect(hours).toBeGreaterThanOrEqual(0)
        expect(hours).toBeLessThanOrEqual(24)
      }
    }
  })

  it('Given a mid-northern latitude, should give a long June day and a short December one', () => {
    expect(daylightHours(JUNE_SOLSTICE, BARCELONA_LATITUDE)).toBeCloseTo(15.171, 3)
    expect(daylightHours(DECEMBER_SOLSTICE, BARCELONA_LATITUDE)).toBeCloseTo(9.178, 3)
  })

  it('Given mirrored hemispheres on the same date, should invert around the equator day rather than around twelve hours', () => {
    const north = daylightHours(JUNE_SOLSTICE, BARCELONA_LATITUDE)
    const south = daylightHours(JUNE_SOLSTICE, -BARCELONA_LATITUDE)
    expect(north).toBeGreaterThan(EQUATOR_DAY_HOURS)
    expect(south).toBeLessThan(EQUATOR_DAY_HOURS)
    expect(north + south).toBeCloseTo(24.349, 3)
  })
})

describe('[daylightTrend]', () => {
  it('Given northern spring, should be lengthening', () => {
    expect(daylightTrend(NORTHERN_SPRING, BARCELONA_LATITUDE)).toBe('lengthening')
  })

  it('Given northern autumn, should be shortening', () => {
    expect(daylightTrend(NORTHERN_AUTUMN, BARCELONA_LATITUDE)).toBe('shortening')
  })

  it('Given the same spring date south of the equator, should be shortening', () => {
    expect(daylightTrend(NORTHERN_SPRING, SANTIAGO_LATITUDE)).toBe('shortening')
  })

  it('Given either solstice at a mid-northern latitude, should be flat', () => {
    expect(daylightTrend(JUNE_SOLSTICE, BARCELONA_LATITUDE)).toBe('flat')
    expect(daylightTrend(DECEMBER_SOLSTICE, BARCELONA_LATITUDE)).toBe('flat')
  })

  it('Given the days either side of the June solstice, should stay flat while the turn is under a minute', () => {
    for (const offset of [-3, -2, -1, 1, 2, 3]) {
      expect(daylightTrend(utc(2026, 5, 21 + offset), BARCELONA_LATITUDE)).toBe('flat')
    }
  })

  it('Given the equator on every day of the year, should be flat', () => {
    for (const day of everyDayOf2026()) {
      expect(daylightTrend(day, EQUATOR_LATITUDE)).toBe('flat')
    }
  })

  it('Given a polar latitude under saturation, should be flat rather than undefined', () => {
    expect(daylightTrend(JUNE_SOLSTICE, SVALBARD_LATITUDE)).toBe('flat')
    expect(daylightTrend(DECEMBER_SOLSTICE, SVALBARD_LATITUDE)).toBe('flat')
  })
})

describe('[daylightDeltaMinutes]', () => {
  it('Given northern spring, should be a positive gain of minutes', () => {
    expect(daylightDeltaMinutes(NORTHERN_SPRING, BARCELONA_LATITUDE)).toBeCloseTo(2.788, 3)
  })

  it('Given northern autumn, should be a negative loss of minutes', () => {
    expect(daylightDeltaMinutes(NORTHERN_AUTUMN, BARCELONA_LATITUDE)).toBeCloseTo(-2.73, 2)
  })

  it('Given mirrored hemispheres on the same date, should invert sign', () => {
    const north = daylightDeltaMinutes(NORTHERN_SPRING, BARCELONA_LATITUDE)
    const south = daylightDeltaMinutes(NORTHERN_SPRING, -BARCELONA_LATITUDE)
    expect(north).toBeGreaterThan(0)
    expect(south).toBeLessThan(0)
    expect(Math.abs(north + south)).toBeLessThan(0.01)
  })

  it('Given either solstice, should be under a minute in magnitude', () => {
    expect(Math.abs(daylightDeltaMinutes(JUNE_SOLSTICE, BARCELONA_LATITUDE))).toBeLessThan(1)
    expect(
      Math.abs(daylightDeltaMinutes(DECEMBER_SOLSTICE, BARCELONA_LATITUDE)),
    ).toBeLessThan(1)
  })

  it('Given polar saturation, should be zero', () => {
    expect(daylightDeltaMinutes(JUNE_SOLSTICE, SVALBARD_LATITUDE)).toBe(0)
    expect(daylightDeltaMinutes(DECEMBER_SOLSTICE, SVALBARD_LATITUDE)).toBe(0)
  })

  it('Given the equator, should stay a small fraction of a minute', () => {
    for (const day of everyDayOf2026()) {
      expect(Math.abs(daylightDeltaMinutes(day, EQUATOR_LATITUDE))).toBeLessThan(0.02)
    }
  })

  it('Given São Paulo across the year, should never reach two minutes a day', () => {
    const magnitudes = everyDayOf2026().map((day) => Math.abs(daylightDeltaMinutes(day, -23.5505)))
    expect(Math.max(...magnitudes)).toBeCloseTo(1.382, 3)
  })

  it('Given every day of the year, should carry the sign that daylightTrend reports', () => {
    for (const latitude of [BARCELONA_LATITUDE, SANTIAGO_LATITUDE, SVALBARD_LATITUDE]) {
      for (const day of everyDayOf2026()) {
        const delta = daylightDeltaMinutes(day, latitude)
        const trend = daylightTrend(day, latitude)
        if (trend === 'lengthening') expect(delta).toBeGreaterThan(0)
        if (trend === 'shortening') expect(delta).toBeLessThan(0)
        if (trend === 'flat') expect(Math.abs(delta)).toBeLessThanOrEqual(1)
      }
    }
  })
})
