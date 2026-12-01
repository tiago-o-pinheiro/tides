import { useQuery } from '@tides/react-kit'
import { formatCount, formatDay } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import { DataTable, type DataTableColumn } from '../../../ui/data-table'
import type { PillKind } from '../../../ui/pill'
import { countedSinceText, projectionRows, type ProjectionRow } from '../ai-math'
import { formatSmallUsd, unpricedNote } from '../ai-text'
import { PROJECTION_RANGE } from '../ai-ranges'
import './projection-plate.css'

const usdOrDash = (value: number | null): string => (value === null ? 'Not known' : formatSmallUsd(value))

const emphasised = (row: ProjectionRow, text: string) =>
  row.key === 'all' ? <strong className="projection-plate__all">{text}</strong> : text

const columns = (users: number): Array<DataTableColumn<ProjectionRow, never>> => [
  { key: 'surface', header: 'Surface', isRowHeader: true, render: (row) => emphasised(row, row.label) },
  { key: 'per-person', header: 'Per person', align: 'end', render: (row) => emphasised(row, usdOrDash(row.perPerson)) },
  { key: 'at-scale', header: `At ${formatCount(users)}`, align: 'end', render: (row) => emphasised(row, usdOrDash(row.atScale)) },
]

export const ProjectionPlate = () => {
  const options = adminQueries.aiUsage(PROJECTION_RANGE)
  const query = useQuery(options)
  useReportSync('AI usage', options.queryKey, query)
  const usage = query.data
  const now = usage ? new Date(usage.asOf) : new Date()
  const badges: PillKind[] = usage?.projection.smallSample ? ['projection', 'directional'] : ['projection']
  const countedSince = usage ? countedSinceText(usage, now) : null
  const subtitle = `A month at the past 30 days' use.${countedSince ? ` ${countedSince}` : ''}`

  return (
    <ChartPanel
      span="narrow"
      title={`At ${formatCount(usage?.projection.users ?? 1000)} people`}
      badge={badges}
      subtitle={subtitle}
      query={query}
      kind="lines"
      isEmpty={(data) => data.projection.checkInMau === 0}
      emptyText="No one checked in during the past 30 days, so there is nothing to scale."
      footer={
        usage && (
          <>
            <p className="t-meta">
              Per person who checked in. Prices from the server's price table, as of{' '}
              {formatDay(usage.pricesAsOf, now)}. Safe to read as a ceiling: use per person usually falls as
              people settle.
            </p>
            {usage.totals.unpricedModels.length > 0 && (
              <p className="t-meta">{unpricedNote(usage.totals.unpricedModels)}</p>
            )}
          </>
        )
      }
    >
      {(data) => (
        <DataTable
          caption={`AI spend per person and at ${formatCount(data.projection.users)} people`}
          columns={columns(data.projection.users)}
          rows={projectionRows(data)}
          rowKey={(row) => row.key}
          dense
        />
      )}
    </ChartPanel>
  )
}
