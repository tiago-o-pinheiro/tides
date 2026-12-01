import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { dailySpreadText, formatUsd } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import { rangeText } from '../../../ui/period-control'
import { StackedBar } from '../../../ui/stacked-bar'
import { SwatchLegend } from '../../../ui/swatch-legend'
import { modelSeries } from '../ai-families'
import { countedSinceText, hasCountedDays, isCounted, pricedModels, pricedSpend, spendRows } from '../ai-math'
import { unpricedNote } from '../ai-text'

interface SpendPlateProps {
  range: Models.AdminRange
}

const SUBTITLE = 'Tokens counted on every call, priced at list price, by model.'

export const SpendPlate = ({ range }: SpendPlateProps) => {
  const options = adminQueries.aiUsage(range)
  const query = useQuery(options)
  useReportSync('AI usage', options.queryKey, query)
  const usage = query.data
  const now = usage ? new Date(usage.asOf) : new Date()
  const series = usage ? modelSeries(pricedModels(usage)) : []
  const countedSince = usage ? countedSinceText(usage, now) : null
  const unpriced = usage ? unpricedNote(usage.totals.unpricedModels) : null

  return (
    <ChartPanel
      span="wide"
      title="Spend per day"
      badge="estimate"
      subtitle={countedSince ? `${SUBTITLE} ${countedSince}` : SUBTITLE}
      query={query}
      height="fill"
      isEmpty={(data) => !hasCountedDays(data) || pricedSpend(data.days) === 0}
      emptyText="No priced spend in this period."
      footer={
        <>
          <SwatchLegend label="Models" items={series} />
          {unpriced && <p className="t-meta">{unpriced}</p>}
        </>
      }
    >
      {(data, animate) => {
        const rows = spendRows(data, now)
        const counted = rows.filter((row) => isCounted(data, row.key))
        const dayTotal = (row: (typeof rows)[number]) =>
          series.reduce((sum, model) => sum + (row.values[model.key] ?? 0), 0)
        return (
          <StackedBar
            label={`Estimated AI spend per day over ${rangeText(range)}: ${dailySpreadText(counted.map(dayTotal), formatUsd)}`}
            rows={rows}
            series={series}
            tooltip={(row) => {
              if (!isCounted(data, row.key)) return [row.label, 'Not counted yet']
              return [
                row.label,
                ...series
                  .filter((model) => (row.values[model.key] ?? 0) > 0)
                  .map((model) => `${model.label}: ${formatUsd(row.values[model.key] ?? 0)}`),
                `All priced: ${formatUsd(dayTotal(row))}`,
              ]
            }}
            animate={animate}
            height="fill"
            yFormat={formatUsd}
            fractionalTicks
            table={{
              caption: 'Estimated AI spend per day, by model',
              columns: ['Day', ...series.map((model) => model.label), 'All priced'],
              rows: counted.map((row) => [
                row.label,
                ...series.map((model) => formatUsd(row.values[model.key] ?? 0)),
                formatUsd(dayTotal(row)),
              ]),
            }}
          />
        )
      }}
    </ChartPanel>
  )
}
