import type { Models } from '@tides/models'
import type { UseQueryResult } from '@tides/react-kit'
import { formatCount } from '../../../core/format'
import { BarSeries } from '../../../ui/bar-series'
import { ChartPanel } from '../../../ui/chart-panel'
import type { DefinitionId } from '../../../ui/definition-popover'
import { PlateStat } from '../../../ui/plate-stat'
import type { StatState } from '../../../ui/stat-tile'
import { weekChangeText } from '../overview-text'
import { fullDaysBefore, weekPointTooltip, weekPoints, type DayCount } from './week-points'

interface WeekComparePlateProps<T extends { asOf: string }> {
  title: string
  definitionId: DefinitionId
  unit: { one: string; other: string }
  compare: Models.AdminPeriodCompare | undefined
  compareState: StatState
  onRetryCompare: () => void
  query: UseQueryResult<T>
  dailyCounts: (data: T) => readonly DayCount[]
}

export const WeekComparePlate = <T extends { asOf: string }>({
  title,
  definitionId,
  unit,
  compare,
  compareState,
  onRetryCompare,
  query,
  dailyCounts,
}: WeekComparePlateProps<T>) => {
  const isZero = compare?.current === 0

  return (
    <ChartPanel
      span="half"
      title={title}
      subtitle="Each full day to yesterday. The 7 days before are drawn faint."
      query={query}
      height="short"
      isEmpty={(data) => fullDaysBefore(data.asOf, dailyCounts(data)).every((day) => day.count === 0)}
      emptyText={`No ${unit.other} in these 14 days.`}
      lead={
        <PlateStat
          label="Past 7 days"
          definitionId={definitionId}
          state={compareState}
          value={compare ? formatCount(compare.current) : ''}
          muted={isZero}
          sub={compare ? (isZero ? 'None in the past 7 days' : weekChangeText(compare)) : null}
          onRetry={onRetryCompare}
        />
      }
    >
      {(data, animate) => {
        const points = weekPoints(fullDaysBefore(data.asOf, dailyCounts(data)))
        const now = new Date()
        const tooltip = weekPointTooltip(unit, now)
        return (
          <BarSeries
            label={`${title} on each of the 14 full days to yesterday. The first 7 are the week before.`}
            points={points}
            tooltip={tooltip}
            animate={animate}
            height="short"
            table={{
              caption: `${title} per day`,
              columns: ['Day', title],
              rows: points.map((point) => [tooltip(point)[0] ?? point.key, formatCount(point.value ?? 0)]),
            }}
          />
        )
      }}
    </ChartPanel>
  )
}
