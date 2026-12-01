import type { Models } from '@tides/models'
import { describe, expect, it } from 'vitest'
import { cellCountText, cohortRow, pooledRow, rampBandLabel, rampLevel } from './cohort-math'

const cohort = (isoWeek: string, n: number, retained: number[]): Models.AdminCohort => ({
  isoWeek,
  weekStart: '2026-09-07',
  n,
  smallSample: n < 30,
  cells: retained.map((count, week) => ({ week, retained: count })),
})

describe('[cohort math]', () => {
  const cohorts = [cohort('2026-W37', 20, [12, 8, 6]), cohort('2026-W38', 14, [9, 5]), cohort('2026-W39', 4, [3])]

  it('Given cohorts of different ages, should pool each week over only the cohorts that reached it', () => {
    const pooled = pooledRow(cohorts)
    expect(pooled.people).toBe(38)
    expect(pooled.cells.map((cell) => [cell.retained, cell.people, cell.firm])).toEqual([
      [24, 38, true],
      [13, 34, true],
      [6, 20, false],
    ])
  })

  it('Given a cohort under 30 people, should keep its cells as counts without colour', () => {
    const row = cohortRow(cohorts[2] as Models.AdminCohort)
    expect(row.firm).toBe(false)
    expect(row.cells[0]).toMatchObject({ retained: 3, people: 4, share: 75, firm: false })
    expect(cellCountText(row.cells[0]!)).toBe('3 of 4')
  })

  it('Given a share, should place it in one of six bands', () => {
    expect(rampLevel(0)).toBe(1)
    expect(rampLevel(9.9)).toBe(1)
    expect(rampLevel(10)).toBe(2)
    expect(rampLevel(49.9)).toBe(4)
    expect(rampLevel(70)).toBe(6)
    expect(rampLevel(100)).toBe(6)
  })

  it('Given a band, should name its edges', () => {
    expect(rampBandLabel(1)).toBe('under 10%')
    expect(rampBandLabel(3)).toBe('20 to 35%')
    expect(rampBandLabel(6)).toBe('70% and over')
  })

  it('Given no cohorts, should pool nothing', () => {
    expect(pooledRow([])).toMatchObject({ people: 0, cells: [] })
  })
})
