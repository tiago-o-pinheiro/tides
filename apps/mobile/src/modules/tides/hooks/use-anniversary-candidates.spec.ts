import { describe, expect, it, vi } from 'vitest'

vi.mock('@tides/react-kit', () => ({
  useQuery: () => ({ data: undefined }),
}))

vi.mock('../../../core/services/auth', () => ({
  apiClient: { get: vi.fn() },
}))

import { anniversaryWindowParams } from './use-anniversary-candidates'

const NOW = new Date(2026, 8, 9, 12, 0, 0)

describe('[anniversaryWindowParams]', () => {
  const params = anniversaryWindowParams(NOW)

  it('Given a date, should name one pair per period', () => {
    expect(Object.keys(params).sort()).toEqual([
      'monthDay',
      'monthFrom',
      'monthTo',
      'weekDay',
      'weekFrom',
      'weekTo',
      'yearDay',
      'yearFrom',
      'yearTo',
    ])
  })

  it('Given a date, should name each target as a civil day key the diary card persists', () => {
    expect(params.weekDay).toBe('2026-09-02')
    expect(params.monthDay).toBe('2026-08-09')
    expect(params.yearDay).toBe('2025-09-09')
  })

  it('Given the week pair, should bound the local day seven days back', () => {
    const opensAt = new Date(params.weekFrom!)

    expect(opensAt.getDate()).toBe(2)
    expect(opensAt.getMonth()).toBe(8)
    expect(opensAt.getHours()).toBe(0)
  })

  it('Given every pair, should send instants the server can read as one calendar day', () => {
    for (const period of ['week', 'month', 'year']) {
      const hours =
        (new Date(params[`${period}To`]!).getTime() -
          new Date(params[`${period}From`]!).getTime()) /
        (60 * 60 * 1000)

      expect(hours).toBeGreaterThanOrEqual(23)
      expect(hours).toBeLessThanOrEqual(25)
    }
  })
})
