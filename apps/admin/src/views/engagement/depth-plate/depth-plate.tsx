import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { formatCount } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import { StackedBar } from '../../../ui/stacked-bar'
import { SwatchLegend } from '../../../ui/swatch-legend'
import { DAYS_BUCKETS, depthRows, depthTooltip, fullWeeks } from '../engagement-text'

interface DepthPlateProps {
  range: Models.AdminRange
}

export const DepthPlate = ({ range }: DepthPlateProps) => {
  const options = adminQueries.engagement(range)
  const query = useQuery(options)
  useReportSync('engagement', options.queryKey, query)

  return (
    <ChartPanel
      span="wide"
      title="Depth of the habit"
      subtitle="People each full week, by how many days they checked in. The number is the people that week."
      query={query}
      isEmpty={(engagement) => fullWeeks(engagement.checkInsPerWeek).every((week) => week.people === 0)}
      emptyText="No full week of check-ins in this period."
      footer={<SwatchLegend label="Days checked in" items={DAYS_BUCKETS} />}
    >
      {(engagement, animate) => {
        const rows = depthRows(engagement.checkInsPerWeek, new Date(engagement.asOf))
        return (
          <StackedBar
            label="Share of each week's people by days checked in"
            rows={rows}
            series={DAYS_BUCKETS}
            tooltip={depthTooltip}
            animate={animate}
            normalize
            height="fill"
            table={{
              caption: 'People by days checked in, per full week',
              columns: ['Week of', 'People', ...DAYS_BUCKETS.map((bucket) => bucket.label)],
              rows: rows.map((row) => [
                row.label,
                row.topLabel ?? '',
                ...DAYS_BUCKETS.map((bucket) => formatCount(row.values[bucket.key] ?? 0)),
              ]),
            }}
          />
        )
      }}
    </ChartPanel>
  )
}
