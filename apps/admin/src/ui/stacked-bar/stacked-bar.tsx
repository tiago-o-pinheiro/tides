import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatPct } from '../../core/format'
import { chartTokens } from '../../theme'
import { toneColor } from '../../tones'
import {
  CHART_ANIMATION_MS,
  ChartFrame,
  baselineStroke,
  gridStroke,
  niceTicks,
  tickStyle,
  tooltipCursor,
  type ChartHeight,
  type HiddenTableData,
} from '../chart-frame'
import { ChartTooltip } from '../chart-tooltip'
import type { StackRow, StackSeries } from './stacked-bar.types'

const PERCENT_SCALE = 100
const NORMALIZED_TICKS = [0, 0.25, 0.5, 0.75, 1]

interface StackedBarProps {
  label: string
  rows: readonly StackRow[]
  series: readonly StackSeries[]
  tooltip: (row: StackRow) => readonly string[]
  animate: boolean
  normalize?: boolean
  fractionalTicks?: boolean
  height?: ChartHeight
  table?: HiddenTableData
  yFormat?: (value: number) => string
}

const stackedMax = (rows: readonly StackRow[], series: readonly StackSeries[]): number =>
  Math.max(0, ...rows.map((row) => series.reduce((sum, entry) => sum + (row.values[entry.key] ?? 0), 0)))

const yScale = (normalize: boolean, fractionalTicks: boolean, rows: readonly StackRow[], series: readonly StackSeries[]) => {
  if (normalize) return { domain: [0, 1], ticks: NORMALIZED_TICKS }
  if (!fractionalTicks) return {}
  const ticks = niceTicks(stackedMax(rows, series), chartTokens.maxTicks - 1)
  return { domain: [0, ticks.at(-1) ?? 0], ticks }
}

const flatten = (rows: readonly StackRow[]) =>
  rows.map((row) => ({ ...row.values, __row: row, label: row.label, key: row.key }))

export const StackedBar = ({
  label,
  rows,
  series,
  tooltip,
  animate,
  normalize = false,
  fractionalTicks = false,
  height = 'regular',
  table,
  yFormat,
}: StackedBarProps) => {
  const hasTopLabels = rows.some((row) => row.topLabel !== undefined)
  const topSeries = series.at(-1)
  const formatY = yFormat ?? (normalize ? (value: number) => formatPct(value * PERCENT_SCALE) : undefined)

  return (
    <ChartFrame label={label} height={height} {...(table ? { table } : {})}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={flatten(rows)}
          stackOffset={normalize ? 'expand' : 'none'}
          barCategoryGap={chartTokens.barCategoryGap}
          margin={{
            top: hasTopLabels ? chartTokens.labelledMarginTop : chartTokens.chartMarginTop,
            right: 0,
            bottom: 0,
            left: 0,
          }}
        >
          <CartesianGrid vertical={false} stroke={gridStroke} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={{ stroke: baselineStroke }}
            tick={tickStyle}
            interval="preserveStartEnd"
            minTickGap={chartTokens.tickGap}
          />
          <YAxis
            width={chartTokens.yAxisWidth}
            tickCount={chartTokens.maxTicks}
            allowDecimals={normalize || fractionalTicks}
            {...yScale(normalize, fractionalTicks, rows, series)}
            axisLine={false}
            tickLine={false}
            tick={tickStyle}
            {...(formatY ? { tickFormatter: formatY } : {})}
          />
          <Tooltip
            cursor={tooltipCursor}
            isAnimationActive={false}
            content={
              <ChartTooltip<{ __row: StackRow }> lines={(entry) => tooltip(entry.__row)} />
            }
          />
          {series.map((entry) => (
            <Bar
              key={entry.key}
              dataKey={entry.key}
              stackId="stack"
              fill={toneColor(entry.tone)}
              isAnimationActive={animate}
              animationDuration={CHART_ANIMATION_MS}
              animationEasing="ease-out"
              {...(entry.key === topSeries?.key ? { radius: chartTokens.barRadius } : {})}
            >
              {hasTopLabels && entry.key === topSeries?.key && (
                <LabelList
                  dataKey={entry.key}
                  content={(props) => {
                    const index = typeof props.index === 'number' ? props.index : -1
                    const text = rows[index]?.topLabel
                    if (text === undefined) return null
                    const x = Number(props.x ?? 0) + Number(props.width ?? 0) / 2
                    const y = Number(props.y ?? 0) - chartTokens.labelOffset
                    return (
                      <text x={x} y={y} textAnchor="middle" {...tickStyle}>
                        {text}
                      </text>
                    )
                  }}
                />
              )}
            </Bar>
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  )
}
