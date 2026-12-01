import type { Models } from '@tides/models'
import { formatCount, formatPct, sharePct } from '../../core/format'
import { isSmallSample } from '../../core/sample'

export const RAMP_BANDS = [10, 20, 35, 50, 70] as const
export const RAMP_LEVELS = RAMP_BANDS.length + 1

export interface GridCell {
  week: number
  retained: number
  people: number
  share: number | null
  firm: boolean
}

export interface GridRow {
  key: string
  weekStart: string | null
  people: number
  firm: boolean
  cells: GridCell[]
}

const cellOf = (week: number, retained: number, people: number, firm: boolean): GridCell => ({
  week,
  retained,
  people,
  share: sharePct(retained, people),
  firm,
})

export const cohortRow = (cohort: Models.AdminCohort): GridRow => ({
  key: cohort.isoWeek,
  weekStart: cohort.weekStart,
  people: cohort.n,
  firm: !cohort.smallSample,
  cells: cohort.cells.map((cell) => cellOf(cell.week, cell.retained, cohort.n, !cohort.smallSample)),
})

export const pooledRow = (cohorts: readonly Models.AdminCohort[]): GridRow => {
  const longest = Math.max(0, ...cohorts.map((cohort) => cohort.cells.length))
  const cells = Array.from({ length: longest }, (_, week) => {
    const reached = cohorts.flatMap((cohort) => {
      const cell = cohort.cells.find((entry) => entry.week === week)
      return cell ? [{ people: cohort.n, retained: cell.retained }] : []
    })
    const people = reached.reduce((sum, entry) => sum + entry.people, 0)
    const retained = reached.reduce((sum, entry) => sum + entry.retained, 0)
    return cellOf(week, retained, people, !isSmallSample(people))
  })
  const people = cohorts.reduce((sum, cohort) => sum + cohort.n, 0)
  return { key: 'pooled', weekStart: null, people, firm: !isSmallSample(people), cells }
}

export const rampLevel = (share: number): number =>
  1 + RAMP_BANDS.filter((threshold) => share >= threshold).length

export const rampBandLabel = (level: number): string => {
  const lower = RAMP_BANDS[level - 2]
  const upper = RAMP_BANDS[level - 1]
  if (lower === undefined) return `under ${formatPct(upper ?? 0)}`
  if (upper === undefined) return `${formatPct(lower)} and over`
  return `${lower} to ${formatPct(upper)}`
}

export const cellCountText = (cell: GridCell): string =>
  `${formatCount(cell.retained)} of ${formatCount(cell.people)}`
