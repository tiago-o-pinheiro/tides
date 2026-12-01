import { useQuery } from '@tides/react-kit'
import { adminQueries } from '../../../core/queries'
import { isSmallSample } from '../../../core/sample'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { StatTile, type StatState } from '../../../ui/stat-tile'
import { overallDays, overallSub, overallValue } from '../exact-days'

const TILES = [
  { day: 2, label: 'Back on day 2' },
  { day: 7, label: 'Day 7' },
  { day: 30, label: 'Day 30' },
] as const

export const RetentionTiles = () => {
  const query = useQuery(adminQueries.retention)
  useReportSync('retention', adminQueries.retention.queryKey, query)
  const { data: retention } = query
  const state: StatState = retention ? 'ready' : query.isError ? 'error' : 'loading'
  const days = retention ? overallDays(retention) : []

  return (
    <div className="stat-row" aria-label="Exact-day returns">
      {TILES.map(({ day, label }) => {
        const overall = days.find((entry) => entry.day === day)
        if (overall && overall.eligible === 0) {
          return <StatTile key={day} label={label} value="Not yet" muted sub="No one is old enough yet" />
        }
        return (
          <StatTile
            key={day}
            label={label}
            definitionId="retention-day"
            state={state}
            value={overall ? overallValue(overall) : ''}
            suffix="%"
            smallSample={overall ? isSmallSample(overall.eligible) : false}
            sub={overall ? overallSub(overall) : null}
            onRetry={() => void query.refetch()}
          />
        )
      })}
    </div>
  )
}
