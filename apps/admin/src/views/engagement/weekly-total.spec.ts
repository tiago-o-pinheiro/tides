import { describe, expect, it } from 'vitest'
import { allWeeksEmpty, weeklyTotalText } from './weekly-total'

const week = (weekStart: string, value: { suppressed: false; count: number } | { suppressed: true }, partial = false) => ({
  weekStart,
  isoWeek: 'W',
  partial,
  value,
})

describe('[weekly total]', () => {
  it('Given hidden weeks, should total only the visible ones and say so', () => {
    const weeks = [
      week('2026-09-28', { suppressed: true }),
      week('2026-10-05', { suppressed: false, count: 9 }),
      week('2026-10-12', { suppressed: false, count: 13 }),
      week('2026-10-19', { suppressed: false, count: 6 }, true),
    ]
    expect(weeklyTotalText(weeks, { one: 'dream entry', other: 'dream entries' })).toBe(
      '22 dream entries in the weeks shown. The hatched week is hidden and left out of the total.',
    )
  })

  it('Given weeks of zero, should read as empty; a hidden week is not empty', () => {
    expect(allWeeksEmpty([week('2026-10-05', { suppressed: false, count: 0 })])).toBe(true)
    expect(allWeeksEmpty([week('2026-10-05', { suppressed: true })])).toBe(false)
  })
})
