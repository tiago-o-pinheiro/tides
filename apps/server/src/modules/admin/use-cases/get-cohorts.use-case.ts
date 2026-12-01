import type { Models } from '@tides/models'
import { AdminCohortsRepository, type AdminCohortRow } from '../repositories/admin-cohorts.repository'
import { isSmallSample } from './_admin-stat'
import { addDays, dayKeyOf, isoWeekLabel, isoWeekStart } from './_admin-window'

export const ADMIN_DEFAULT_COHORT_WEEKS = 12

export const cohortGrid = (
  rows: readonly AdminCohortRow[],
  currentWeekStart: Date,
  weeks: number,
): Models.AdminCohort[] =>
  Array.from({ length: weeks }, (_, index) => {
    const weeksElapsed = weeks - index
    const weekStart = addDays(currentWeekStart, -7 * weeksElapsed)
    const weekKey = dayKeyOf(weekStart)
    const n = rows.find((row) => row.kind === 'size' && row.weekStart === weekKey)?.people ?? 0
    const cells = Array.from({ length: weeksElapsed }, (_, week) => ({
      week,
      retained:
        rows.find((row) => row.kind === 'cell' && row.weekStart === weekKey && row.week === week)
          ?.people ?? 0,
    }))
    return { isoWeek: isoWeekLabel(weekStart), weekStart: weekKey, n, smallSample: isSmallSample(n), cells }
  })

export class GetCohortsUseCase {
  private readonly repository = new AdminCohortsRepository()

  execute = async (
    query: Models.AdminCohortsQuery,
    now: Date = new Date(),
  ): Promise<Models.AdminCohorts> => {
    const weeks = query.weeks ?? ADMIN_DEFAULT_COHORT_WEEKS
    const currentWeekStart = isoWeekStart(now)
    const firstWeekStart = addDays(currentWeekStart, -7 * weeks)
    const rows = await this.repository.getCohortRows(
      dayKeyOf(firstWeekStart),
      dayKeyOf(currentWeekStart),
    )
    return {
      asOf: now.toISOString(),
      weeks,
      currentWeekStart: dayKeyOf(currentWeekStart),
      cohorts: cohortGrid(rows, currentWeekStart, weeks),
    }
  }
}
