import type { Models } from '@tides/models'
import { sharePct } from '../../../core/format'
import { pooledRow } from '../cohort-math'

export const POOLED_FIRM = 'pooled-firm'
export const POOLED_DIRECTIONAL = 'pooled-directional'

export interface CurveRow {
  key: string
  label: string
  week: number
  pooledRetained: number | null
  pooledPeople: number | null
  values: Record<string, number | null>
}

export const curveRows = (cohorts: Models.AdminCohorts): CurveRow[] => {
  const pooled = pooledRow(cohorts.cohorts).cells
  return pooled.map((cell, week) => {
    const next = pooled[week + 1]
    const firm = cell.firm ? cell.share : null
    const directional = !cell.firm || (next !== undefined && !next.firm) ? cell.share : null
    const values: Record<string, number | null> = {
      [POOLED_FIRM]: firm,
      [POOLED_DIRECTIONAL]: directional,
    }
    cohorts.cohorts.forEach((cohort) => {
      const reached = cohort.cells.find((entry) => entry.week === week)
      values[cohort.isoWeek] = reached ? sharePct(reached.retained, cohort.n) : null
    })
    return {
      key: `week-${week}`,
      label: String(week),
      week,
      pooledRetained: cell.retained,
      pooledPeople: cell.people,
      values,
    }
  })
}
