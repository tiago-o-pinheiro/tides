import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { formatCount } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { rangeText } from '../../../ui/period-control'
import { StatTile, type StatState } from '../../../ui/stat-tile'
import { cohortSize, reachedCount, reachedText } from '../growth-text'

interface GrowthTilesProps {
  range: Models.AdminRange
}

const STEP_TILES = [
  { label: 'Finished onboarding', step: 'onboarded' },
  { label: 'First check-in', step: 'first-check-in' },
] as const

export const GrowthTiles = ({ range }: GrowthTilesProps) => {
  const options = adminQueries.growth(range)
  const query = useQuery(options)
  useReportSync('growth', options.queryKey, query)
  const { data: growth } = query
  const state: StatState = growth ? 'ready' : query.isError ? 'error' : 'loading'
  const retry = () => void query.refetch()
  const now = growth ? new Date(growth.asOf) : new Date()
  const total = growth?.signups.total
  const matured = growth ? cohortSize(growth.activation) : 0

  return (
    <div className="stat-row" aria-label="Arrivals">
      <StatTile
        label="New accounts"
        state={state}
        value={total ? formatCount(total.value) : ''}
        muted={total?.value === 0}
        smallSample={total?.smallSample ?? false}
        sub={total?.value === 0 ? `None in ${rangeText(range)}` : null}
        onRetry={retry}
      />
      {STEP_TILES.map((tile) => {
        if (growth && matured === 0) {
          return (
            <StatTile
              key={tile.step}
              label={tile.label}
              value="Not yet"
              muted
              sub={`No one in this period joined ${growth.activation.minAgeDays} days ago or more`}
            />
          )
        }
        return (
          <StatTile
            key={tile.step}
            label={tile.label}
            state={state}
            value={growth ? formatCount(reachedCount(growth.activation, tile.step)) : ''}
            smallSample={growth?.activation.smallSample ?? false}
            sub={growth ? reachedText(growth.activation, tile.step, now) : null}
            onRetry={retry}
          />
        )
      })}
    </div>
  )
}
