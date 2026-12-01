import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useQuery } from '@tides/react-kit'
import { countNoun, formatCount, formatDay, formatPct } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { chartTokens, colorTokens } from '../../../theme'
import { toneColor } from '../../../tones'
import {
  CHART_ANIMATION_MS,
  ChartFrame,
  baselineStroke,
  gridStroke,
  tickStyle,
} from '../../../ui/chart-frame'
import { ChartPanel } from '../../../ui/chart-panel'
import { ChartTooltip } from '../../../ui/chart-tooltip'
import type { RetentionWeeks } from '../retention-weeks'
import { POOLED_DIRECTIONAL, POOLED_FIRM, curveRows, type CurveRow } from './curve-rows'
import { useRaisedCohort } from './hooks/use-raised-cohort'

interface RetentionCurvesProps {
  weeks: RetentionWeeks
}

const percentTick = (value: number) => formatPct(value)

export const RetentionCurves = ({ weeks }: RetentionCurvesProps) => {
  const options = adminQueries.cohorts(weeks)
  const query = useQuery(options)
  useReportSync('the cohorts', options.queryKey, query)
  const { raised, raise, lower } = useRaisedCohort()

  return (
    <ChartPanel
      span="wide"
      title="Retention curves"
      subtitle="Share of each cohort that checked in, by week after joining."
      query={query}
      height="tall"
      isEmpty={(cohorts) => cohorts.cohorts.length === 0}
      emptyText={`No one joined in these ${weeks} weeks.`}
      footer={<p className="t-meta">Dashed lines are weeks under 30 people.</p>}
    >
      {(cohorts, animate) => {
        const rows = curveRows(cohorts)
        const now = new Date(cohorts.asOf)
        const raisedCohort = cohorts.cohorts.find((cohort) => cohort.isoWeek === raised)
        const tooltipLines = (row: CurveRow): string[] => {
          const pooled = row.pooledPeople
            ? `All cohorts: ${formatPct(row.values[POOLED_FIRM] ?? row.values[POOLED_DIRECTIONAL] ?? null)}, ${formatCount(row.pooledRetained ?? 0)} of ${formatCount(row.pooledPeople)}`
            : 'All cohorts: not yet'
          const share = raisedCohort ? row.values[raisedCohort.isoWeek] ?? null : null
          const cohortLine =
            raisedCohort && share !== null
              ? [`Joined ${formatDay(raisedCohort.weekStart, now)}: ${formatPct(share)} of ${countNoun(raisedCohort.n, 'person', 'people')}`]
              : []
          return [`Week ${row.week} after joining`, pooled, ...cohortLine]
        }
        return (
          <ChartFrame
            height="tall"
            label={`Retention curves for ${countNoun(cohorts.cohorts.length, 'weekly cohort', 'weekly cohorts')}, with all cohorts pooled`}
            table={{
              caption: 'All cohorts pooled, by week after joining',
              columns: ['Week', 'Checked in', 'Share'],
              rows: rows.map((row) => [
                row.label,
                `${formatCount(row.pooledRetained ?? 0)} of ${formatCount(row.pooledPeople ?? 0)}`,
                formatPct(row.values[POOLED_FIRM] ?? row.values[POOLED_DIRECTIONAL] ?? null),
              ]),
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={rows.map((row) => ({ ...row.values, label: row.label, __row: row }))}
                margin={{ top: chartTokens.chartMarginTop, right: chartTokens.tickGap, bottom: 0, left: 0 }}
              >
                <CartesianGrid vertical={false} stroke={gridStroke} />
                <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: baselineStroke }} tick={tickStyle} />
                <YAxis
                  width={chartTokens.yAxisWidth}
                  domain={[0, 100]}
                  tickCount={chartTokens.maxTicks}
                  axisLine={false}
                  tickLine={false}
                  tick={tickStyle}
                  tickFormatter={percentTick}
                />
                <Tooltip
                  cursor={{ stroke: colorTokens['--rule-strong'] }}
                  isAnimationActive={false}
                  content={<ChartTooltip<{ __row: CurveRow }> lines={(row) => tooltipLines(row.__row)} />}
                />
                {cohorts.cohorts.map((cohort) => {
                  const isRaised = cohort.isoWeek === raised
                  return (
                    <Line
                      key={cohort.isoWeek}
                      dataKey={cohort.isoWeek}
                      type="monotone"
                      stroke={isRaised ? colorTokens['--ink'] : colorTokens['--cohort-line']}
                      strokeWidth={isRaised ? chartTokens.raisedStroke : chartTokens.cohortStroke}
                      {...(cohort.smallSample ? { strokeDasharray: chartTokens.dash } : {})}
                      dot={false}
                      activeDot={false}
                      connectNulls={false}
                      onMouseEnter={() => raise(cohort.isoWeek)}
                      onMouseLeave={lower}
                      isAnimationActive={animate}
                      animationDuration={CHART_ANIMATION_MS}
                      animationEasing="ease-out"
                    />
                  )
                })}
                <Line
                  dataKey={POOLED_FIRM}
                  type="monotone"
                  stroke={toneColor('data-1')}
                  strokeWidth={chartTokens.pooledStroke}
                  dot={false}
                  activeDot={{ r: chartTokens.pooledStroke * 2, strokeWidth: 0 }}
                  connectNulls={false}
                  isAnimationActive={animate}
                  animationDuration={CHART_ANIMATION_MS}
                  animationEasing="ease-out"
                />
                <Line
                  dataKey={POOLED_DIRECTIONAL}
                  type="monotone"
                  stroke={toneColor('data-1')}
                  strokeWidth={chartTokens.pooledStroke}
                  strokeDasharray={chartTokens.dash}
                  dot={false}
                  activeDot={{ r: chartTokens.pooledStroke * 2, strokeWidth: 0 }}
                  connectNulls={false}
                  isAnimationActive={animate}
                  animationDuration={CHART_ANIMATION_MS}
                  animationEasing="ease-out"
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartFrame>
        )
      }}
    </ChartPanel>
  )
}
