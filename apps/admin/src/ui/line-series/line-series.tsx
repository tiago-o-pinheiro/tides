import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { chartTokens, colorTokens } from '../../theme'
import { toneColor } from '../../tones'
import {
  CHART_ANIMATION_MS,
  ChartFrame,
  baselineStroke,
  gridStroke,
  tickStyle,
  type ChartHeight,
  type HiddenTableData,
} from '../chart-frame'
import { ChartTooltip } from '../chart-tooltip'
import { AttentionDot } from './attention-dot'
import type { LinePoint, LineSeriesEntry } from './line-series.types'


interface LineSeriesProps {
  label: string
  points: readonly LinePoint[]
  series: readonly LineSeriesEntry[]
  tooltip: (point: LinePoint) => readonly string[]
  animate: boolean
  yFormat: (value: number) => string
  yDomain?: [number, number | 'auto']
  reference?: { value: number; label: string } | null
  height?: ChartHeight
  table?: HiddenTableData
}

export const LineSeries = ({
  label,
  points,
  series,
  tooltip,
  animate,
  yFormat,
  yDomain,
  reference = null,
  height = 'regular',
  table,
}: LineSeriesProps) => {
  const rows = points.map((point) => ({ ...point.values, label: point.label, __point: point }))
  const hasMarker = points.some((point) => point.marked)

  return (
    <ChartFrame label={label} height={height} {...(table ? { table } : {})}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={rows}
          margin={{ top: chartTokens.labelledMarginTop, right: chartTokens.edgeInset, bottom: 0, left: 0 }}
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
            axisLine={false}
            tickLine={false}
            tick={tickStyle}
            tickFormatter={yFormat}
            {...(yDomain ? { domain: yDomain } : {})}
          />
          <Tooltip
            cursor={{ stroke: colorTokens['--rule-strong'] }}
            isAnimationActive={false}
            content={<ChartTooltip<{ __point: LinePoint }> lines={(row) => tooltip(row.__point)} />}
          />
          {reference && (
            <ReferenceLine
              y={reference.value}
              stroke={colorTokens['--ink-3']}
              strokeDasharray={chartTokens.referenceDash}
              label={{
                value: reference.label,
                position: 'insideTopRight',
                ...tickStyle,
              }}
            />
          )}
          {series.map((entry, index) => (
            <Line
              key={entry.key}
              dataKey={entry.key}
              type="monotone"
              stroke={toneColor(entry.tone)}
              strokeWidth={chartTokens.shareStroke}
              {...(entry.dashed ? { strokeDasharray: chartTokens.dash } : {})}
              dot={hasMarker && index === 0 ? <AttentionDot /> : false}
              activeDot={{ r: chartTokens.shareStroke * 2, strokeWidth: 0 }}
              connectNulls={false}
              isAnimationActive={animate}
              animationDuration={CHART_ANIMATION_MS}
              animationEasing="ease-out"
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  )
}
