import { useQuery } from '@tides/react-kit'
import { countNoun, dailySpreadText, formatCount, formatPct, sharePct } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import { StackedBar } from '../../../ui/stacked-bar'
import { SwatchLegend } from '../../../ui/swatch-legend'
import type { ExplorationChoice } from '../mood-sky-choices'
import { MOODS, trendRows } from '../mood-sky-text'

interface MoodTimePlateProps {
  choice: ExplorationChoice
}

export const MoodTimePlate = ({ choice }: MoodTimePlateProps) => {
  const options = adminQueries.exploration(choice)
  const query = useQuery(options)
  useReportSync('mood and sky', options.queryKey, query)
  const unit = choice.basis === 'people' ? { one: 'person', other: 'people' } : { one: 'check-in', other: 'check-ins' }
  const counts = query.data?.trend.filter((day) => day.observations > 0).map((day) => day.observations) ?? []
  const subtitle =
    choice.basis === 'people'
      ? `Each bar is the people who checked in that day, ${dailySpreadText(counts)}.`
      : `Each bar is one day's check-ins, ${dailySpreadText(counts)}.`

  return (
    <ChartPanel
      othersStillUpdate={false}
      span="wide"
      title="Mood over time"
      subtitle={subtitle}
      query={query}
      height="fill"
      isEmpty={(exploration) => exploration.trend.every((day) => day.observations === 0)}
      emptyText="No check-ins in this period."
      footer={<SwatchLegend label="Moods" items={MOODS} />}
    >
      {(exploration, animate) => {
        const rows = trendRows(exploration.trend, new Date(exploration.asOf))
        const totalOf = (key: string) => exploration.trend.find((day) => day.date === key)?.observations ?? 0
        return (
          <StackedBar
            label={`Daily mood mix over the past ${choice.days} days, ${dailySpreadText(counts)}`}
            rows={rows}
            series={MOODS}
            tooltip={(row) => {
              const total = totalOf(row.key)
              return [
                `${row.label}, ${countNoun(total, unit.one, unit.other)}`,
                ...MOODS.filter((mood) => (row.values[mood.key] ?? 0) > 0).map((mood) => {
                  const count = row.values[mood.key] ?? 0
                  return `${mood.label}: ${formatCount(count)}, ${formatPct(sharePct(count, total))}`
                }),
              ]
            }}
            animate={animate}
            normalize
            height="fill"
            table={{
              caption: 'Mood mix per day',
              columns: ['Day', ...MOODS.map((mood) => mood.label), 'All'],
              rows: rows
                .filter((row) => totalOf(row.key) > 0)
                .map((row) => [
                  row.label,
                  ...MOODS.map((mood) => formatCount(row.values[mood.key] ?? 0)),
                  formatCount(totalOf(row.key)),
                ]),
            }}
          />
        )
      }}
    </ChartPanel>
  )
}
