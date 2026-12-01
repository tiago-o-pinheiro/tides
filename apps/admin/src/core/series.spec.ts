import { describe, expect, it } from 'vitest'
import {
  dayKeysBetween,
  dayKeysEndingOn,
  daysBetween,
  isoWeekStart,
  shiftDay,
  trailingAverage,
  zeroFill,
} from './series'

describe('[series]', () => {
  it('Given a day, should step across month ends in UTC', () => {
    expect(shiftDay('2026-10-01', -1)).toBe('2026-09-30')
    expect(daysBetween('2026-09-03', '2027-03-01')).toBe(179)
  })

  it('Given an end day, should list the days that lead up to it, oldest first', () => {
    expect(dayKeysEndingOn('2026-10-19', 3)).toEqual(['2026-10-17', '2026-10-18', '2026-10-19'])
    expect(dayKeysBetween('2026-10-18', '2026-10-19')).toEqual(['2026-10-18', '2026-10-19'])
    expect(dayKeysBetween('2026-10-20', '2026-10-19')).toEqual([])
  })

  it('Given days the server left out, should count them as zero', () => {
    expect(zeroFill(['2026-10-18', '2026-10-19'], [{ date: '2026-10-19', count: 3 }])).toEqual([
      { date: '2026-10-18', count: 0 },
      { date: '2026-10-19', count: 3 },
    ])
  })

  it('Given a window longer than the history so far, should leave the average blank', () => {
    expect(trailingAverage([1, 2, 3, 6], 3)).toEqual([null, null, 2, 11 / 3])
  })

  it('Given an ISO week, should find its Monday, including weeks that start in the year before', () => {
    expect(isoWeekStart('2026-W42')).toBe('2026-10-12')
    expect(isoWeekStart('2026-W01')).toBe('2025-12-29')
    expect(isoWeekStart('2021-W01')).toBe('2021-01-04')
    expect(isoWeekStart('not a week')).toBeNull()
  })
})
