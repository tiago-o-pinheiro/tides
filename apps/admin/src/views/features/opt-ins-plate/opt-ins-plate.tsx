import { useQuery } from '@tides/react-kit'
import { formatCount, sharePct } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import { DataTable, type DataTableColumn } from '../../../ui/data-table'
import { ShareBar } from '../../../ui/share-bar'
import { SuppressedValue } from '../../../ui/suppressed-value'
import { optInRows, type OptInRow } from '../feature-rows'
import { FeatureCell } from './feature-cell'

const COLUMNS: ReadonlyArray<DataTableColumn<OptInRow, never>> = [
  { key: 'feature', header: 'Feature', isRowHeader: true, render: (row) => <FeatureCell row={row} /> },
  { key: 'default', header: 'Default', render: (row) => row.defaultText },
  {
    key: 'on',
    header: 'On',
    align: 'end',
    render: (row) => (row.on.suppressed ? <SuppressedValue variant="row" /> : formatCount(row.on.count)),
  },
  {
    key: 'share',
    header: 'Share',
    render: (row) => (row.on.suppressed ? null : <ShareBar share={sharePct(row.on.count, row.outOf)} />),
  },
  { key: 'out-of', header: 'Out of', align: 'end', render: (row) => formatCount(row.outOf) },
]

export const OptInsPlate = () => {
  const query = useQuery(adminQueries.features)
  useReportSync('features', adminQueries.features.queryKey, query)

  return (
    <ChartPanel
      othersStillUpdate={false}
      title="Opt-ins"
      subtitle="Every account, as things stand today."
      query={query}
      kind="lines"
      isEmpty={(features) => features.accounts === 0}
      emptyText="No accounts yet."
    >
      {(features) => (
        <DataTable caption="Features people have switched on" columns={COLUMNS} rows={optInRows(features)} rowKey={(row) => row.key} />
      )}
    </ChartPanel>
  )
}
