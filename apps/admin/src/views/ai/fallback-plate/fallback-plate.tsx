import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { fallbackFires } from '../../../core/attention/attention-rules'
import { formatCount, formatPct } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { isSmallSample } from '../../../core/sample'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import { LineSeries } from '../../../ui/line-series'
import { rangeText } from '../../../ui/period-control'
import { fallbackPoints, fallbackTotals, typicalFallbackTotal, usualFallbackShare, type FallbackPoint } from '../ai-math'

interface FallbackPlateProps {
  range: Models.AdminRange
}

const percentTick = (value: number) => formatPct(value)

const pointText = (point: FallbackPoint): string =>
  point.total === 0
    ? 'No insights written'
    : `${formatCount(point.canned)} of ${formatCount(point.total)} canned, ${formatPct(point.values.share ?? null)}`

const usualText = (usual: number | null): string => {
  if (usual === null) return ''
  return usual === 0 ? ', usually none' : `, usually ${formatPct(usual)}`
}

export const FallbackPlate = ({ range }: FallbackPlateProps) => {
  const options = adminQueries.aiUsage(range)
  const query = useQuery(options)
  const pulse = useQuery(adminQueries.pulse)
  useReportSync('AI usage', options.queryKey, query)
  useReportSync('the overview', adminQueries.pulse.queryKey, pulse)
  const firesToday = pulse.data ? fallbackFires(pulse.data) : false

  return (
    <ChartPanel
      span="narrow"
      title="Fell back to canned text"
      subtitle="Share of insights answered with canned text because the AI timed out or failed."
      query={query}
      height="fill"
      isEmpty={(usage) => fallbackTotals(usage).total === 0}
      emptyText="No insights written in this period."
    >
      {(usage, animate) => {
        const points = fallbackPoints(usage, new Date(usage.asOf), firesToday)
        const usual = usualFallbackShare(usage)
        const byKey = new Map(points.map((point) => [point.key, point]))
        return (
          <LineSeries
            label={`Daily share of insights that fell back to canned text over ${rangeText(range)}${usualText(usual)}${firesToday ? ', and high today' : ''}`}
            points={points}
            series={[
              { key: 'share', label: 'Fell back', tone: 'data-1', dashed: isSmallSample(typicalFallbackTotal(usage)) },
            ]}
            tooltip={(point) => {
              const day = byKey.get(point.key)
              return [point.label, day ? pointText(day) : '']
            }}
            animate={animate}
            yFormat={percentTick}
            yDomain={[0, 'auto']}
            reference={usual === null || usual === 0 ? null : { value: usual, label: 'Usual' }}
            height="fill"
            table={{
              caption: 'Insights that fell back to canned text, per day',
              columns: ['Day', 'Canned', 'Insights', 'Share'],
              rows: points
                .filter((point) => point.total > 0)
                .map((point) => [point.label, formatCount(point.canned), formatCount(point.total), formatPct(point.values.share ?? null)]),
            }}
          />
        )
      }}
    </ChartPanel>
  )
}
