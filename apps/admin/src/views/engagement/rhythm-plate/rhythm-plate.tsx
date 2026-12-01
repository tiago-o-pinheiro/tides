import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { countNoun, formatCount, formatPct } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { BarSeries } from '../../../ui/bar-series'
import { ChartPanel } from '../../../ui/chart-panel'
import { GAP_LABELS, gapPoints } from '../engagement-text'

interface RhythmPlateProps {
  range: Models.AdminRange
}

const percentTick = (value: number) => formatPct(value)

export const RhythmPlate = ({ range }: RhythmPlateProps) => {
  const options = adminQueries.engagement(range)
  const query = useQuery(options)
  useReportSync('engagement', options.queryKey, query)

  return (
    <ChartPanel
      span="narrow"
      title="Rhythm"
      subtitle="Days between one check-in and the next, as a share of all gaps."
      query={query}
      height="fill"
      isEmpty={(engagement) => engagement.gaps.every((gap) => gap.count === 0)}
      emptyText="No one checked in twice in this period."
    >
      {(engagement, animate) => {
        const points = gapPoints(engagement.gaps)
        const gapOf = (key: string) => engagement.gaps.find((gap) => gap.bucket === key)
        return (
          <BarSeries
            label="Share of gaps between check-ins, by length"
            points={points}
            tooltip={(point) => {
              const gap = gapOf(point.key)
              if (gap === undefined) return []
              return [`${GAP_LABELS[gap.bucket]} apart`, `${countNoun(gap.count, 'gap', 'gaps')}, ${formatPct(point.value)}`]
            }}
            animate={animate}
            everyTick
            valueLabel={(point) => formatPct(point.value)}
            yFormat={percentTick}
            height="fill"
            table={{
              caption: 'Gaps between check-ins',
              columns: ['Gap', 'Gaps', 'Share'],
              rows: engagement.gaps.map((gap, index) => [
                GAP_LABELS[gap.bucket],
                formatCount(gap.count),
                formatPct(points[index]?.value ?? null),
              ]),
            }}
          />
        )
      }}
    </ChartPanel>
  )
}
