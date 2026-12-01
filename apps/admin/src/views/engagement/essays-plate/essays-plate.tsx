import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { formatCount } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import { rangeText } from '../../../ui/period-control'
import { PlateStat } from '../../../ui/plate-stat'

interface EssaysPlateProps {
  range: Models.AdminRange
}

const ESSAY_STATES = [
  { key: 'pinned', label: 'Pinned' },
  { key: 'dismissed', label: 'Dismissed' },
  { key: 'released', label: 'Released' },
] as const

export const EssaysPlate = ({ range }: EssaysPlateProps) => {
  const options = adminQueries.engagement(range)
  const query = useQuery(options)
  useReportSync('engagement', options.queryKey, query)

  return (
    <ChartPanel span="half" title="Essays" subtitle={`In ${rangeText(range)}.`} query={query} kind="lines">
      {(engagement) => (
        <div className="plate-stats">
          {ESSAY_STATES.map((state) => {
            const count = engagement.essays[state.key]
            return (
              <PlateStat
                key={state.key}
                label={state.label}
                value={formatCount(count)}
                muted={count === 0}
                sub={count === 0 ? `None in ${rangeText(range)}` : null}
              />
            )
          })}
        </div>
      )}
    </ChartPanel>
  )
}
