import { useQuery } from '@tides/react-kit'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import { FLAG_GROUPS, UNGROUPED, flagsIn } from '../flag-groups'
import { FlagTable } from './flag-table'

export const FlagPlates = () => {
  const query = useQuery(adminQueries.flags)
  useReportSync('the flags', adminQueries.flags.queryKey, query)

  if (query.data === undefined) {
    return (
      <ChartPanel title="Settings" query={query} kind="lines" othersStillUpdate={false}>
        {() => null}
      </ChartPanel>
    )
  }

  const { flags } = query.data
  return [...FLAG_GROUPS, UNGROUPED]
    .map((group) => ({ group, rows: flagsIn(group, flags) }))
    .filter(({ rows }) => rows.length > 0)
    .map(({ group, rows }) => (
      <ChartPanel key={group.key} title={group.title} query={query} kind="lines" othersStillUpdate={false}>
        {() => <FlagTable caption={`${group.title} settings`} flags={rows} />}
      </ChartPanel>
    ))
}
