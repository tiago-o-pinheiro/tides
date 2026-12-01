import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { countNoun, formatCount } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { BarSeries } from '../../../ui/bar-series'
import { ChartPanel } from '../../../ui/chart-panel'
import { fullWeeks, suppressibleWeekPoints } from '../engagement-text'
import { allWeeksEmpty, weeklyTotalText } from '../weekly-total'

interface DreamsPlateProps {
  range: Models.AdminRange
}

const UNIT = { one: 'dream entry', other: 'dream entries' }

export const DreamsPlate = ({ range }: DreamsPlateProps) => {
  const options = adminQueries.engagement(range)
  const query = useQuery(options)
  useReportSync('engagement', options.queryKey, query)
  const weeks = query.data?.dreamsPerWeek ?? []

  return (
    <ChartPanel
      span="half"
      title="Dream entries per week"
      subtitle="Full weeks only."
      query={query}
      isEmpty={(engagement) => allWeeksEmpty(engagement.dreamsPerWeek)}
      emptyText={`No dream entries in these ${fullWeeks(weeks).length} weeks.`}
      footer={<p className="t-meta">{weeklyTotalText(weeks, UNIT)}</p>}
    >
      {(engagement, animate) => {
        const points = suppressibleWeekPoints(engagement.dreamsPerWeek, new Date(engagement.asOf))
        return (
          <BarSeries
            label="Dream entries per full week"
            points={points}
            tooltip={(point) =>
              point.hidden
                ? [`Week of ${point.label}`, 'Hidden, fewer than 5 people']
                : [`Week of ${point.label}`, countNoun(point.value ?? 0, UNIT.one, UNIT.other)]
            }
            animate={animate}
            valueLabel={(point) => formatCount(point.value ?? 0)}
            table={{
              caption: 'Dream entries per full week',
              columns: ['Week of', 'Dream entries'],
              rows: points.map((point) => [point.label, point.hidden ? 'Hidden' : formatCount(point.value ?? 0)]),
            }}
          />
        )
      }}
    </ChartPanel>
  )
}
