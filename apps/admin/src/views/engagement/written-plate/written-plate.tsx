import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { formatCount, formatPct } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { isSmallSample } from '../../../core/sample'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import { LineSeries } from '../../../ui/line-series'
import { fullWeeks, writtenPoints } from '../engagement-text'

interface WrittenPlateProps {
  range: Models.AdminRange
}

const percentTick = (value: number) => formatPct(value)

export const WrittenPlate = ({ range }: WrittenPlateProps) => {
  const options = adminQueries.engagement(range)
  const query = useQuery(options)
  useReportSync('engagement', options.queryKey, query)

  return (
    <ChartPanel
      span="half"
      title="Written or left empty"
      subtitle="Share of each full week's check-ins with a written reflection."
      query={query}
      isEmpty={(engagement) => fullWeeks(engagement.checkInsPerWeek).every((week) => week.total === 0)}
      emptyText="No full week of check-ins in this period."
    >
      {(engagement, animate) => {
        const points = writtenPoints(engagement.checkInsPerWeek, new Date(engagement.asOf))
        const thin = points.some((point) => isSmallSample(point.people))
        const byKey = new Map(points.map((point) => [point.key, point]))
        return (
          <LineSeries
            label="Share of check-ins with a written reflection, per full week"
            points={points}
            series={[{ key: 'written', label: 'Written', tone: 'data-1', dashed: thin }]}
            tooltip={(point) => {
              const week = byKey.get(point.key)
              return [
                `Week of ${point.label}`,
                week
                  ? `${formatCount(week.written)} of ${formatCount(week.total)} written, ${formatPct(week.values.written)}`
                  : '',
              ]
            }}
            animate={animate}
            yFormat={percentTick}
            yDomain={[0, 100]}
            table={{
              caption: 'Written reflections per full week',
              columns: ['Week of', 'Written', 'Check-ins', 'Share'],
              rows: points.map((point) => [
                point.label,
                formatCount(point.written),
                formatCount(point.total),
                formatPct(point.values.written),
              ]),
            }}
          />
        )
      }}
    </ChartPanel>
  )
}
