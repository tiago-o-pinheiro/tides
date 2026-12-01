import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { formatDay } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { isoWeekStart } from '../../../core/series'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import { DataTable, type DataTableColumn } from '../../../ui/data-table'
import { EXACT_DAYS, exactDayText } from '../exact-days'
import type { RetentionWeeks } from '../retention-weeks'

interface ExactDaysPlateProps {
  weeks: RetentionWeeks
}

type Cohort = Models.AdminRetentionCohort

const columns = (now: Date): Array<DataTableColumn<Cohort, never>> => [
  {
    key: 'joined',
    header: 'Joined',
    isRowHeader: true,
    render: (cohort) => {
      const monday = isoWeekStart(cohort.cohortWeek)
      return monday === null ? cohort.cohortWeek : formatDay(monday, now)
    },
  },
  ...EXACT_DAYS.map((exact) => ({
    key: `day-${exact.day}`,
    header: `Day ${exact.day}`,
    align: 'end' as const,
    render: (cohort: Cohort) => exactDayText(cohort, exact),
  })),
]

export const ExactDaysPlate = ({ weeks }: ExactDaysPlateProps) => {
  const query = useQuery(adminQueries.retention)
  useReportSync('retention', adminQueries.retention.queryKey, query)

  return (
    <ChartPanel
      span="narrow"
      title="Exact days, by signup week"
      subtitle="Checked in on that exact day after joining."
      query={query}
      kind="lines"
      isEmpty={(retention) => retention.cohorts.length === 0}
      emptyText="No signup weeks yet."
    >
      {(retention) => (
        <DataTable
          caption="Exact-day returns by signup week"
          columns={columns(new Date())}
          rows={[...retention.cohorts].reverse().slice(0, weeks)}
          rowKey={(cohort) => cohort.cohortWeek}
          dense
        />
      )}
    </ChartPanel>
  )
}
