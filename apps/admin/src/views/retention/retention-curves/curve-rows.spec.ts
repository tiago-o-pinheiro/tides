import type { Models } from '@tides/models'
import { describe, expect, it } from 'vitest'
import { POOLED_DIRECTIONAL, POOLED_FIRM, curveRows } from './curve-rows'

const cohort = (isoWeek: string, n: number, retained: number[]): Models.AdminCohort => ({
  isoWeek,
  weekStart: '2026-09-07',
  n,
  smallSample: n < 30,
  cells: retained.map((count, week) => ({ week, retained: count })),
})

describe('[retention curves]', () => {
  const cohorts: Models.AdminCohorts = {
    asOf: '2026-10-19T12:00:00.000Z',
    weeks: 12,
    currentWeekStart: '2026-10-19',
    cohorts: [cohort('2026-W37', 20, [10, 8, 5]), cohort('2026-W38', 20, [12, 6])],
  }

  it('Given a pooled curve that thins out, should hand over from solid to dashed at the shared week', () => {
    const rounded = (key: string) =>
      curveRows(cohorts).map((row) => {
        const value = row.values[key] ?? null
        return value === null ? null : Math.round(value)
      })
    expect(rounded(POOLED_FIRM)).toEqual([55, 35, null])
    expect(rounded(POOLED_DIRECTIONAL)).toEqual([null, 35, 25])
  })

  it('Given each cohort, should give its share for the weeks it reached and nothing after', () => {
    const rows = curveRows(cohorts)
    expect(rows.map((row) => row.values['2026-W38'])).toEqual([60, 30, null])
    expect(rows[2]).toMatchObject({ label: '2', pooledRetained: 5, pooledPeople: 20 })
  })
})
