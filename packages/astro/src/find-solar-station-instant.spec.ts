import { describe, it, expect } from 'vitest'
import { findSolarStationInstant } from './find-solar-station-instant'

const TOLERANCE_MS = 2 * 60 * 1000

const minutesBetween = (a: Date, b: Date): number =>
  Math.abs(a.getTime() - b.getTime()) / (60 * 1000)

describe('[findSolarStationInstant]', () => {
  it('Given 2026, should return the March equinox within 2 minutes of the USNO instant (2026-03-20 14:46 UTC)', () => {
    const result = findSolarStationInstant(2026, 'march-equinox')
    expect(result).not.toBeNull()
    const expected = new Date('2026-03-20T14:46:00Z')
    expect(minutesBetween(new Date(result as string), expected)).toBeLessThanOrEqual(
      TOLERANCE_MS / 60_000,
    )
  })

  it('Given 2026, should return the June solstice within 2 minutes of the USNO instant (2026-06-21 08:24 UTC)', () => {
    const result = findSolarStationInstant(2026, 'june-solstice')
    expect(result).not.toBeNull()
    const expected = new Date('2026-06-21T08:24:00Z')
    expect(minutesBetween(new Date(result as string), expected)).toBeLessThanOrEqual(
      TOLERANCE_MS / 60_000,
    )
  })

  it('Given 2026, should return the September equinox within 2 minutes of the USNO instant (2026-09-23 00:05 UTC)', () => {
    const result = findSolarStationInstant(2026, 'september-equinox')
    expect(result).not.toBeNull()
    const expected = new Date('2026-09-23T00:05:00Z')
    expect(minutesBetween(new Date(result as string), expected)).toBeLessThanOrEqual(
      TOLERANCE_MS / 60_000,
    )
  })

  it('Given 2026, should return the December solstice within 2 minutes of the USNO instant (2026-12-21 20:50 UTC)', () => {
    const result = findSolarStationInstant(2026, 'december-solstice')
    expect(result).not.toBeNull()
    const expected = new Date('2026-12-21T20:50:00Z')
    expect(minutesBetween(new Date(result as string), expected)).toBeLessThanOrEqual(
      TOLERANCE_MS / 60_000,
    )
  })

  it('Given 2020, a different year, should return the June solstice within 2 minutes of the published instant (2020-06-20 21:44 UTC)', () => {
    const result = findSolarStationInstant(2020, 'june-solstice')
    expect(result).not.toBeNull()
    const expected = new Date('2020-06-20T21:44:00Z')
    expect(minutesBetween(new Date(result as string), expected)).toBeLessThanOrEqual(
      TOLERANCE_MS / 60_000,
    )
  })

  it('Given a non-finite year, should return null', () => {
    expect(findSolarStationInstant(Number.NaN, 'march-equinox')).toBeNull()
  })

  it('Given the four stations of the same year, should return them in calendar order', () => {
    const march = new Date(findSolarStationInstant(2026, 'march-equinox') as string)
    const june = new Date(findSolarStationInstant(2026, 'june-solstice') as string)
    const september = new Date(findSolarStationInstant(2026, 'september-equinox') as string)
    const december = new Date(findSolarStationInstant(2026, 'december-solstice') as string)
    expect(march.getTime()).toBeLessThan(june.getTime())
    expect(june.getTime()).toBeLessThan(september.getTime())
    expect(september.getTime()).toBeLessThan(december.getTime())
  })
})
