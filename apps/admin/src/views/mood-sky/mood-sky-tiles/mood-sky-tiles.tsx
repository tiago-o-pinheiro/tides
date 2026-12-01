import { useQuery } from '@tides/react-kit'
import { countNoun, formatCount } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { isSmallSample } from '../../../core/sample'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { StatTile, type StatState } from '../../../ui/stat-tile'
import type { ExplorationChoice } from '../mood-sky-choices'

interface MoodSkyTilesProps {
  choice: ExplorationChoice
}

export const MoodSkyTiles = ({ choice }: MoodSkyTilesProps) => {
  const options = adminQueries.exploration(choice)
  const query = useQuery(options)
  useReportSync('mood and sky', options.queryKey, query)
  const current = query.data?.current
  const state: StatState = current ? 'ready' : query.isError ? 'error' : 'loading'
  const retry = () => void query.refetch()
  const people = current?.distinctUsers ?? 0

  return (
    <div className="stat-row" aria-label="Who wrote">
      <StatTile
        label="People"
        state={state}
        value={formatCount(people)}
        muted={people === 0}
        smallSample={current ? people > 0 && isSmallSample(people) : false}
        sub={
          current && choice.basis === 'checkins'
            ? countNoun(current.observations, 'check-in', 'check-ins')
            : 'who checked in'
        }
        onRetry={retry}
      />
      <StatTile
        label="First-time writers"
        state={state}
        value={formatCount(current?.firstTimeWriters ?? 0)}
        muted={current?.firstTimeWriters === 0}
        sub="checked in for the first time"
        onRetry={retry}
      />
      <StatTile
        label="Returning"
        state={state}
        value={formatCount(current?.returningWriters ?? 0)}
        muted={current?.returningWriters === 0}
        sub="had checked in before"
        onRetry={retry}
      />
    </div>
  )
}
