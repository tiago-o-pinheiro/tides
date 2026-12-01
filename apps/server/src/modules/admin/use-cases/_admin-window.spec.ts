import { describe, expect, it } from 'vitest'
import {
  daysBetween,
  dayKeyOf,
  isoWeekLabel,
  isoWeekStart,
  trailingDaysWindow,
} from './_admin-window'

const at = (iso: string) => new Date(iso)

describe('[admin window helpers]', () => {
  it('Given a range, should cover that many UTC days ending today', () => {
    expect(trailingDaysWindow(30, at('2026-10-19T23:59:00Z'))).toEqual({
      start: at('2026-09-20T00:00:00Z'),
      startDay: '2026-09-20',
      endDay: '2026-10-19',
    })
    expect(trailingDaysWindow(7, at('2026-10-19T00:00:00Z')).startDay).toBe('2026-10-13')
  })

  it('Given any day of a week, should find its Monday in UTC', () => {
    expect(dayKeyOf(isoWeekStart(at('2026-10-19T08:00:00Z')))).toBe('2026-10-19')
    expect(dayKeyOf(isoWeekStart(at('2026-10-25T23:00:00Z')))).toBe('2026-10-19')
    expect(dayKeyOf(isoWeekStart(at('2026-10-18T23:59:00Z')))).toBe('2026-10-12')
  })

  it('Given week starts around a year boundary, should label the ISO year and week', () => {
    expect(isoWeekLabel(at('2026-10-19T00:00:00Z'))).toBe('2026-W43')
    expect(isoWeekLabel(at('2025-12-29T00:00:00Z'))).toBe('2026-W01')
    expect(isoWeekLabel(at('2026-12-28T00:00:00Z'))).toBe('2026-W53')
    expect(isoWeekLabel(at('2027-01-04T00:00:00Z'))).toBe('2027-W01')
  })

  it('Given two moments, should count calendar days between their UTC dates', () => {
    expect(daysBetween(at('2026-10-19T22:00:00Z'), at('2027-03-01T00:00:00Z'))).toBe(133)
  })
})
