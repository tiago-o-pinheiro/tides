import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { formatCount } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { BarSeries } from '../../../ui/bar-series'
import { ChartPanel } from '../../../ui/chart-panel'
import { rangeText } from '../../../ui/period-control'
import { signupPoints, signupTooltip } from '../growth-text'

interface SignupsPlateProps {
  range: Models.AdminRange
}

export const SignupsPlate = ({ range }: SignupsPlateProps) => {
  const options = adminQueries.growth(range)
  const query = useQuery(options)
  useReportSync('growth', options.queryKey, query)

  return (
    <ChartPanel
      othersStillUpdate={false}
      span="wide"
      title="New accounts per day"
      subtitle="The line is the 7-day average, on the same scale."
      badge={query.data?.signups.total.smallSample ? 'directional' : null}
      query={query}
      height="fill"
      isEmpty={(growth) => growth.signups.total.value === 0}
      emptyText={`No new accounts in ${rangeText(range)}.`}
    >
      {(growth, animate) => {
        const points = signupPoints(growth, new Date(growth.asOf))
        return (
          <BarSeries
            label={`New accounts per day over ${rangeText(range)}, with the 7-day average`}
            points={points}
            tooltip={signupTooltip}
            animate={animate}
            showAverage
            height="fill"
            table={{
              caption: 'New accounts per day',
              columns: ['Day', 'New accounts', '7-day average'],
              rows: points.map((point) => [
                point.label,
                formatCount(point.value ?? 0),
                typeof point.average === 'number' ? point.average.toFixed(1) : '',
              ]),
            }}
          />
        )
      }}
    </ChartPanel>
  )
}
