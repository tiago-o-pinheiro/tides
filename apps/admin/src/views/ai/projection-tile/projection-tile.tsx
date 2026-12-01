import { useQuery } from '@tides/react-kit'
import { formatCount, formatUsd } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { StatTile, type StatState } from '../../../ui/stat-tile'
import { projectionRows } from '../ai-math'
import { PROJECTION_RANGE } from '../ai-ranges'

export const ProjectionTile = () => {
  const options = adminQueries.aiUsage(PROJECTION_RANGE)
  const query = useQuery(options)
  useReportSync('AI usage', options.queryKey, query)
  const { data: usage } = query
  const state: StatState = usage ? 'ready' : query.isError ? 'error' : 'loading'
  const all = usage ? projectionRows(usage).at(-1) : undefined
  const users = usage?.projection.users ?? 1000

  return all && all.atScale === null ? (
    <StatTile label={`At ${formatCount(users)} people`} value="Not yet" muted sub="No one checked in to scale from" />
  ) : (
    <StatTile
      label={`At ${formatCount(users)} people`}
      badge="projection"
      state={state}
      value={formatUsd(all?.atScale ?? 0)}
      smallSample={usage?.projection.smallSample ?? false}
      sub="a month, at today's use"
      onRetry={() => void query.refetch()}
    />
  )
}
