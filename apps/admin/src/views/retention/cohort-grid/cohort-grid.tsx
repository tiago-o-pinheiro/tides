import type { CSSProperties } from 'react'
import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { formatCount, formatDay } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import { PILL_LABELS, Pill } from '../../../ui/pill'
import { RAMP_LEVELS, cohortRow, pooledRow, rampBandLabel, type GridRow } from '../cohort-math'
import type { RetentionWeeks } from '../retention-weeks'
import { CohortCell } from './cohort-cell'
import './cohort-grid.css'

interface CohortGridProps {
  weeks: RetentionWeeks
}

const rowLabel = (row: GridRow, now: Date): string =>
  row.weekStart === null ? 'All cohorts' : formatDay(row.weekStart, now)

const gridRows = (cohorts: Models.AdminCohorts): GridRow[] => [
  pooledRow(cohorts.cohorts),
  ...cohorts.cohorts.map(cohortRow),
]

export const CohortGrid = ({ weeks }: CohortGridProps) => {
  const options = adminQueries.cohorts(weeks)
  const query = useQuery(options)
  useReportSync('the cohorts', options.queryKey, query)
  const columns = Array.from({ length: weeks }, (_, week) => week)

  return (
    <ChartPanel
      title="Who checked in, week by week"
      subtitle="Each row is the week people joined. Each cell is a week after it."
      query={query}
      kind="lines"
      isEmpty={(cohorts) => cohorts.cohorts.length === 0}
      emptyText={`No one joined in these ${weeks} weeks.`}
      footer={
        <div className="cohort-grid__legend">
          <ul className="cohort-grid__ramp" aria-label="Share of the cohort">
            {Array.from({ length: RAMP_LEVELS }, (_, index) => index + 1).map((level) => (
              <li key={level} className="cohort-grid__band">
                <span className={`cohort-grid__swatch cohort-grid__cell--level-${level}`} aria-hidden />
                {rampBandLabel(level)}
              </li>
            ))}
          </ul>
          <p className="t-meta">
            Rows under 30 people show counts without colour, so a single person cannot paint a cell.
          </p>
        </div>
      }
    >
      {(cohorts) => {
        const now = new Date(cohorts.asOf)
        return (
          <div className="cohort-grid" role="region" aria-label="Weekly cohorts" tabIndex={0}>
            <table className="cohort-grid__table" style={{ '--weeks': weeks } as CSSProperties}>
              <caption className="visually-hidden">
                People who checked in during each week after joining, by the week they joined
              </caption>
              <thead>
                <tr>
                  <th scope="col" rowSpan={2} className="cohort-grid__header cohort-grid__label">
                    Joined
                  </th>
                  <th scope="col" rowSpan={2} className="cohort-grid__header cohort-grid__size">
                    People
                  </th>
                  <th scope="colgroup" colSpan={weeks} className="cohort-grid__header">
                    Weeks after joining
                  </th>
                </tr>
                <tr>
                  {columns.map((week) => (
                    <th key={week} scope="col" className="cohort-grid__header cohort-grid__week">
                      {week}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {gridRows(cohorts).map((row) => (
                  <tr key={row.key} className={row.weekStart === null ? 'cohort-grid__pooled' : undefined}>
                    <th scope="row" className="cohort-grid__label">
                      <span className="cohort-grid__label-text">{rowLabel(row, now)}</span>
                      {!row.firm && <Pill>{PILL_LABELS.directional}</Pill>}
                    </th>
                    <td className="cohort-grid__size">{formatCount(row.people)}</td>
                    {columns.map((week) => (
                      <CohortCell key={week} cell={row.cells.find((cell) => cell.week === week)} />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      }}
    </ChartPanel>
  )
}
