import { useQuery } from '@tides/react-kit'
import { formatUsd } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { StatTile, type StatState } from '../../../ui/stat-tile'
import { monthSpanText, monthToDate } from '../ai-math'
import { monthCoverRange } from '../ai-ranges'

export const MonthSpendTile = () => {
  const options = adminQueries.aiUsage(monthCoverRange(new Date()))
  const query = useQuery(options)
  useReportSync('AI usage', options.queryKey, query)
  const { data: usage } = query
  const state: StatState = usage ? 'ready' : query.isError ? 'error' : 'loading'
  const month = usage ? monthToDate(usage) : null
  const span = month ? monthSpanText(month.startDay, month.endDay) : null
  const without = month && month.unpriced.length > 0 ? `, without ${month.unpriced.join(', ')}` : ''

  return (
    <StatTile
      label="Spend this month"
      badge="estimate"
      state={state}
      value={formatUsd(month?.spend ?? 0)}
      muted={month?.spend === 0}
      sub={span ? `${span}${without}` : null}
      onRetry={() => void query.refetch()}
    />
  )
}
