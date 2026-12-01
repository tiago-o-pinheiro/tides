import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { dailySpreadText, formatCount } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import { LegendChips } from '../../../ui/legend-chips'
import { rangeText } from '../../../ui/period-control'
import { StackedBar } from '../../../ui/stacked-bar'
import { familiesIn } from '../ai-families'
import { callRows, countedSinceText, familyTotals, hasCountedDays, isCounted } from '../ai-math'
import { useHiddenKeys } from './hooks/use-hidden-keys'

interface CallsPlateProps {
  range: Models.AdminRange
}

const SUBTITLE = 'By what they were for. Weekly ones arrive on Mondays.'

const sumOf = (values: Readonly<Record<string, number | null>>): number =>
  Object.values(values).reduce<number>((sum, value) => sum + (value ?? 0), 0)

export const CallsPlate = ({ range }: CallsPlateProps) => {
  const options = adminQueries.aiUsage(range)
  const query = useQuery(options)
  useReportSync('AI usage', options.queryKey, query)
  const { hiddenKeys, toggle } = useHiddenKeys()
  const usage = query.data
  const now = usage ? new Date(usage.asOf) : new Date()
  const totals = usage ? familyTotals(usage) : {}
  const families = usage ? familiesIn(usage.days) : []
  const countedSince = usage ? countedSinceText(usage, now) : null

  return (
    <ChartPanel
      span="wide"
      title="AI calls per day"
      subtitle={countedSince ? `${SUBTITLE} ${countedSince}` : SUBTITLE}
      query={query}
      height="fill"
      isEmpty={(data) => !hasCountedDays(data) || data.totals.calls === 0}
      emptyText="No AI calls counted in this period."
      lead={
        usage && hasCountedDays(usage) && usage.totals.calls > 0 ? (
          <LegendChips
            label="Show or hide a purpose"
            chips={families.map((family) => ({ ...family, total: formatCount(totals[family.key] ?? 0) }))}
            hiddenKeys={hiddenKeys}
            onToggle={toggle}
          />
        ) : null
      }
    >
      {(data, animate) => {
        const rows = callRows(data, now)
        const shown = families.filter((family) => !hiddenKeys.includes(family.key))
        const counted = rows.filter((row) => isCounted(data, row.key))
        return (
          <StackedBar
            label={`AI calls per day over ${rangeText(range)}: ${dailySpreadText(counted.map((row) => sumOf(row.values)))}`}
            rows={rows}
            series={shown}
            tooltip={(row) => {
              if (!isCounted(data, row.key)) return [row.label, 'Not counted yet']
              const lines = shown
                .filter((family) => (row.values[family.key] ?? 0) > 0)
                .map((family) => `${family.label}: ${formatCount(row.values[family.key] ?? 0)}`)
              return [row.label, ...lines, `All shown: ${formatCount(shown.reduce((sum, family) => sum + (row.values[family.key] ?? 0), 0))}`]
            }}
            animate={animate}
            height="fill"
            table={{
              caption: 'AI calls per day, by purpose',
              columns: ['Day', ...families.map((family) => family.label), 'All'],
              rows: counted.map((row) => [
                row.label,
                ...families.map((family) => formatCount(row.values[family.key] ?? 0)),
                formatCount(sumOf(row.values)),
              ]),
            }}
          />
        )
      }}
    </ChartPanel>
  )
}
