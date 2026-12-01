import { describe, expect, it } from 'vitest'
import { localDayOfYear, localNoonOffset } from './local-day-index'

describe('[localDayOfYear]', () => {
  it('Given the first day of the year, should count it as day one', () => {
    expect(localDayOfYear(new Date(2026, 0, 1, 0, 30, 0, 0))).toBe(1)
  })

  it('Given the last day of a common year, should count three hundred and sixty-five', () => {
    expect(localDayOfYear(new Date(2026, 11, 31, 23, 30, 0, 0))).toBe(365)
  })

  it('Given the last day of a leap year, should count one more', () => {
    expect(localDayOfYear(new Date(2028, 11, 31, 12, 0, 0, 0))).toBe(366)
  })

  it('Given any hour of the same civil day, should return the same index — the anchor is noon, not the wall clock', () => {
    const dawn = new Date(2026, 5, 21, 4, 5, 0, 0)
    const midnight = new Date(2026, 5, 21, 23, 59, 0, 0)
    expect(localDayOfYear(dawn)).toBe(localDayOfYear(midnight))
  })
})

describe('[localNoonOffset]', () => {
  it('Given no offset, should land on noon of the same day whatever hour it was given', () => {
    const noon = localNoonOffset(new Date(2026, 2, 14, 3, 15, 0, 0), 0)
    expect([noon.getFullYear(), noon.getMonth(), noon.getDate(), noon.getHours()]).toEqual([
      2026, 2, 14, 12,
    ])
  })

  it('Given an offset across a month boundary, should roll the calendar rather than clamp', () => {
    const next = localNoonOffset(new Date(2026, 0, 31, 12, 0, 0, 0), 1)
    expect([next.getMonth(), next.getDate()]).toEqual([1, 1])
  })

  it('Given a negative offset across a year boundary, should roll backwards', () => {
    const previous = localNoonOffset(new Date(2026, 0, 1, 12, 0, 0, 0), -1)
    expect([previous.getFullYear(), previous.getMonth(), previous.getDate()]).toEqual([2025, 11, 31])
  })
})
