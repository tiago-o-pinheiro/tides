import { describe, expect, it } from 'vitest'
import { dayKeyToEpochDay, dayOfYearAngle, epochDayToDayKey, isNextCalendarDay } from './local-day'

describe('[dayKeyToEpochDay]', () => {
  it('Given the epoch origin, should return 0', () => {
    expect(dayKeyToEpochDay('1970-01-01')).toBe(0)
  })

  it('Given any key, should round-trip through epochDayToDayKey', () => {
    for (const key of ['2025-01-01', '2025-12-31', '2024-02-29', '2026-07-12']) {
      expect(epochDayToDayKey(dayKeyToEpochDay(key))).toBe(key)
    }
  })
})

describe('[isNextCalendarDay]', () => {
  it('Given consecutive days, should return true across month and leap boundaries', () => {
    expect(isNextCalendarDay('2025-01-31', '2025-02-01')).toBe(true)
    expect(isNextCalendarDay('2024-02-28', '2024-02-29')).toBe(true)
    expect(isNextCalendarDay('2025-12-31', '2026-01-01')).toBe(true)
  })

  it('Given non-consecutive or reversed days, should return false', () => {
    expect(isNextCalendarDay('2025-01-01', '2025-01-03')).toBe(false)
    expect(isNextCalendarDay('2025-01-02', '2025-01-01')).toBe(false)
  })
})

describe('[dayOfYearAngle]', () => {
  it('Given January 1st, should return 0', () => {
    expect(dayOfYearAngle('2025-01-01')).toBe(0)
  })

  it('Given the year midpoint, should return approximately π', () => {
    expect(dayOfYearAngle('2025-07-02')).toBeCloseTo(Math.PI, 1)
  })

  it('Given late December, should approach 2π without wrapping', () => {
    const angle = dayOfYearAngle('2025-12-31')
    expect(angle).toBeGreaterThan(Math.PI * 1.9)
    expect(angle).toBeLessThan(Math.PI * 2)
  })
})
