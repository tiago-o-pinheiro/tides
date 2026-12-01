import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { formatCount } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import type { DefinitionId } from '../../../ui/definition-popover'
import { Sparkline } from '../../../ui/sparkline'
import { StatTile, type StatState } from '../../../ui/stat-tile'
import { stickinessDefinition, stickinessTileText } from '../overview-text'

interface ActiveTile {
  label: string
  definitionId: DefinitionId
  stat: (pulse: Models.AdminPulse) => Models.AdminStat
  zeroText: string
}

const ACTIVE_TILES: readonly ActiveTile[] = [
  {
    label: 'Active today',
    definitionId: 'active-today',
    stat: (pulse) => pulse.serverActive.dau,
    zeroText: 'None in the past 24 hours',
  },
  {
    label: 'Active this week',
    definitionId: 'active-week',
    stat: (pulse) => pulse.serverActive.wau,
    zeroText: 'None in the past 7 days',
  },
]

const monthSub = (pulse: Models.AdminPulse) => {
  const values = pulse.metricDays.map((day) => day.serverMau)
  const checkedIn = `${formatCount(pulse.checkInActive.mau.value)} checked in`
  return (
    <>
      {values.length > 1 && (
        <Sparkline label={`People active each month, over the past ${values.length} days`} values={values} />
      )}
      {checkedIn}
    </>
  )
}

export const PeopleTiles = () => {
  const query = useQuery(adminQueries.pulse)
  useReportSync('the overview', adminQueries.pulse.queryKey, query)
  const { data: pulse, refetch } = query
  const state: StatState = pulse ? 'ready' : query.isError ? 'error' : 'loading'
  const retry = { onRetry: () => void refetch() }

  const month = pulse?.serverActive.mau

  return (
    <div className="stat-row" aria-label="People">
      {ACTIVE_TILES.map((tile) => {
        const stat = pulse ? tile.stat(pulse) : null
        return (
          <StatTile
            key={tile.label}
            label={tile.label}
            definitionId={tile.definitionId}
            state={state}
            value={stat ? formatCount(stat.value) : ''}
            muted={stat?.value === 0}
            smallSample={stat?.smallSample ?? false}
            {...(stat?.value === 0 ? { sub: tile.zeroText } : {})}
            {...retry}
          />
        )
      })}
      <StatTile
        label="Active this month"
        definitionId="active-month"
        state={state}
        value={month ? formatCount(month.value) : ''}
        muted={month?.value === 0}
        smallSample={month?.smallSample ?? false}
        {...(pulse ? { sub: monthSub(pulse) } : {})}
        {...retry}
      />
      <StatTile
        label="Stickiness"
        state={state}
        {...(pulse
          ? { definitionText: stickinessDefinition(pulse), ...stickinessTileText(pulse) }
          : { value: '' })}
        {...retry}
      />
    </div>
  )
}
