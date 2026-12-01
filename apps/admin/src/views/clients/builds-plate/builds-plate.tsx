import { useQuery } from '@tides/react-kit'
import { oldBuilds, type OldBuild } from '../../../core/attention/attention-rules'
import { formatCount, formatDay, sharePct } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import { DataTable, type DataTableColumn } from '../../../ui/data-table'
import { ShareBar } from '../../../ui/share-bar'
import { buildRows, type BuildRow } from '../build-rows'
import { BuildCell } from './build-cell'

const NOT_KNOWN = 'Not known'

const platformCell = (row: BuildRow, count: number) =>
  row.version === null && row.unknownPlatform === row.people && row.people > 0 ? NOT_KNOWN : formatCount(count)

const seenCell = (value: string | null, now: Date) => (value === null ? '' : formatDay(value, now))

const columns = (
  active: number,
  flagged: readonly OldBuild[],
  now: Date,
): Array<DataTableColumn<BuildRow, never>> => [
  { key: 'build', header: 'Build', isRowHeader: true, render: (row) => <BuildCell row={row} oldBuilds={flagged} /> },
  { key: 'ios', header: 'iPhone', align: 'end', render: (row) => platformCell(row, row.ios) },
  { key: 'android', header: 'Android', align: 'end', render: (row) => platformCell(row, row.android) },
  { key: 'people', header: 'People', align: 'end', render: (row) => formatCount(row.people) },
  {
    key: 'share',
    header: 'Share of active people',
    render: (row) => <ShareBar share={sharePct(row.people, active)} tone={row.tone} />,
  },
  { key: 'first', header: 'First seen', align: 'end', render: (row) => seenCell(row.firstSeenAt, now) },
  { key: 'last', header: 'Last seen', align: 'end', render: (row) => seenCell(row.lastSeenAt, now) },
]

export const BuildsPlate = () => {
  const query = useQuery(adminQueries.clients)
  const pulse = useQuery(adminQueries.pulse)
  useReportSync('the builds', adminQueries.clients.queryKey, query)
  useReportSync('the overview', adminQueries.pulse.queryKey, pulse)
  const windowDays = query.data?.windowDays ?? 30

  return (
    <ChartPanel
      title="Builds"
      subtitle={`People active in the past ${windowDays} days, by the build they last used. Newest first.`}
      query={query}
      kind="lines"
      isEmpty={(clients) => clients.serverActive === 0}
      emptyText={`No one was active in the past ${windowDays} days.`}
      footer={
        <p className="t-meta">
          For phones that don't report a build, the platform is read from the user agent saved when they signed in.
        </p>
      }
    >
      {(clients) => (
        <DataTable
          caption="People on each build"
          columns={columns(clients.serverActive, pulse.data ? oldBuilds(pulse.data, clients) : [], new Date(clients.asOf))}
          rows={buildRows(clients)}
          rowKey={(row) => row.key}
        />
      )}
    </ChartPanel>
  )
}
