import { describe, expect, it } from 'vitest'
import { dayKeysEndingOn } from '../../../core/series'
import { fullDaysBefore, weekPointTooltip, weekPoints } from './week-points'

describe('[week points]', () => {
  const month = dayKeysEndingOn('2026-10-19', 30).map((date, index) => ({ date, count: index }))
  const days = fullDaysBefore('2026-10-19T18:00:00.000Z', month)

  it('Given a month that runs into today, should keep the fourteen full days to yesterday', () => {
    expect(days).toHaveLength(14)
    expect(days[0]).toEqual({ date: '2026-10-05', count: 15 })
    expect(days.at(-1)).toEqual({ date: '2026-10-18', count: 28 })
  })

  it('Given a sparse series, should fill the missing days with zero', () => {
    const sparse = fullDaysBefore('2026-10-19T08:00:00.000Z', [{ date: '2026-10-17', count: 2 }])
    expect(sparse.filter((day) => day.count > 0)).toEqual([{ date: '2026-10-17', count: 2 }])
    expect(sparse).toHaveLength(14)
  })

  it('Given fourteen days, should draw the first seven faint', () => {
    const points = weekPoints(days)
    expect(points[0]).toEqual({ key: '2026-10-05', label: '5', value: 15, muted: true })
    expect(points[6]?.muted).toBe(true)
    expect(points[7]).toEqual({ key: '2026-10-12', label: '12', value: 22, muted: false })
  })

  it('Given a faint day, should name it as the week before in the tooltip', () => {
    const tooltip = weekPointTooltip({ one: 'new account', other: 'new accounts' }, new Date(2026, 9, 19))
    const [faint, current] = [weekPoints(days)[0], weekPoints(days)[13]]
    expect(faint && tooltip(faint)).toEqual(['5 Oct, the week before', '15 new accounts'])
    expect(current && tooltip({ ...current, value: 1 })).toEqual(['18 Oct', '1 new account'])
  })
})
