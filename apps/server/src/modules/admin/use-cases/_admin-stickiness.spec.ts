import { describe, expect, it } from 'vitest'
import { averageStickiness, checkInMonthStickiness, serverStickiness } from './_admin-stickiness'

describe('[averageStickiness]', () => {
  it('Given daily ratios, should average them rather than divide the sums', () => {
    const result = averageStickiness([
      { day: '2026-10-17', dau: 1, mau: 2 },
      { day: '2026-10-18', dau: 1, mau: 10 },
    ])

    expect(result.pct).toBe(30)
  })

  it('Given days with nobody active, should skip them and return null when none remain', () => {
    expect(averageStickiness([{ day: '2026-10-18', dau: 0, mau: 0 }]).pct).toBeNull()
  })

  it('Given a peak MAU under thirty, should mark the figure as a small sample', () => {
    expect(averageStickiness([{ day: '2026-10-18', dau: 10, mau: 29 }]).smallSample).toBe(true)
    expect(averageStickiness([{ day: '2026-10-18', dau: 10, mau: 30 }]).smallSample).toBe(false)
  })
})

describe('[serverStickiness]', () => {
  const metricDay = (day: string, serverDau: number, serverMau: number) => ({
    day,
    serverDau,
    serverWau: serverDau,
    serverMau,
  })

  it('Given fewer than seven snapshot days, should return no figure and the days it has', () => {
    const result = serverStickiness([metricDay('2026-10-19', 3, 8)])

    expect(result.pct).toBeNull()
    expect(result.days).toEqual([{ day: '2026-10-19', dau: 3, mau: 8 }])
  })

  it('Given more than seven snapshot days, should average only the latest seven', () => {
    const days = [
      metricDay('2026-10-12', 8, 8),
      ...Array.from({ length: 7 }, (_, index) => metricDay(`2026-10-1${index + 3}`, 1, 4)),
    ]

    expect(serverStickiness(days).pct).toBe(25)
  })
})

describe('[checkInMonthStickiness]', () => {
  it('Given thirty days of check-ins, should divide the average day by the month\'s people, unrounded', () => {
    const result = checkInMonthStickiness({ mau: 17, monthUserDays: 167 })

    expect(result).toEqual({ pct: 32.7, smallSample: true, averageDau: 5.6 })
  })

  it('Given nobody checked in, should return no figure', () => {
    expect(checkInMonthStickiness({ mau: 0, monthUserDays: 0 })).toEqual({
      pct: null,
      smallSample: true,
      averageDau: 0,
    })
  })

  it('Given thirty people or more in the month, should stop marking it a small sample', () => {
    expect(checkInMonthStickiness({ mau: 29, monthUserDays: 90 }).smallSample).toBe(true)
    expect(checkInMonthStickiness({ mau: 30, monthUserDays: 90 }).smallSample).toBe(false)
  })
})
