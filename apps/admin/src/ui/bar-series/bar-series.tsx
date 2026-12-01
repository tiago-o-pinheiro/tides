import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  LabelList,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { chartTokens, colorTokens } from '../../theme'
import { toneColor, type Tone } from '../../tones'
import {
  CHART_ANIMATION_MS,
  ChartFrame,
  baselineStroke,
  gridStroke,
  tickStyle,
  tooltipCursor,
  type ChartHeight,
  type HiddenTableData,
} from '../chart-frame'
import { ChartTooltip } from '../chart-tooltip'
import { AxisTick } from './axis-tick'
import type { BarPoint } from './bar-series.types'
import { HATCH_DEFS } from './hatch-defs'
import { HiddenBar } from './hidden-bar'


interface BarSeriesProps {
  label: string
  points: readonly BarPoint[]
  tooltip: (point: BarPoint) => readonly string[]
  animate: boolean
  tone?: Tone
  everyTick?: boolean
  valueLabel?: (point: BarPoint) => string
  showAverage?: boolean
  height?: ChartHeight
  table?: HiddenTableData
  yFormat?: (value: number) => string
}

export const BarSeries = ({
  label,
  points,
  tooltip,
  animate,
  tone = 'data-1',
  everyTick = false,
  valueLabel,
  showAverage = false,
  height = 'regular',
  table,
  yFormat,
}: BarSeriesProps) => {
  const hiddenLabels = new Set(points.filter((point) => point.hidden).map((point) => point.label))
  const hasHidden = hiddenLabels.size > 0
  const labelled = valueLabel !== undefined
  const rows = points.map((point) => ({ ...point, bar: point.hidden ? 0 : point.value }))
  const color = toneColor(tone)
  const mutedColor = colorTokens['--previous-period']

  return (
    <ChartFrame label={label} height={height} {...(table ? { table } : {})}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={rows}
          barCategoryGap={chartTokens.barCategoryGap}
          margin={{
            top: labelled ? chartTokens.labelledMarginTop : chartTokens.chartMarginTop,
            right: 0,
            bottom: hasHidden ? chartTokens.tickFontSize + chartTokens.labelOffset : 0,
            left: 0,
          }}
        >
          {HATCH_DEFS}
          <CartesianGrid vertical={false} stroke={gridStroke} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={{ stroke: baselineStroke }}
            interval={everyTick ? 0 : 'preserveStartEnd'}
            minTickGap={chartTokens.tickGap}
            tick={<AxisTick hiddenLabels={hiddenLabels} />}
          />
          <YAxis
            width={chartTokens.yAxisWidth}
            tickCount={chartTokens.maxTicks}
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={tickStyle}
            {...(yFormat ? { tickFormatter: yFormat } : {})}
          />
          <Tooltip
            cursor={tooltipCursor}
            isAnimationActive={false}
            content={<ChartTooltip<BarPoint> lines={tooltip} />}
          />
          <Bar
            dataKey="bar"
            radius={chartTokens.barRadius}
            isAnimationActive={animate}
            animationDuration={CHART_ANIMATION_MS}
            animationEasing="ease-out"
            {...(hasHidden ? { background: <HiddenBar labelled={labelled} /> } : {})}
          >
            {rows.map((row) => (
              <Cell key={row.key} fill={row.muted ? mutedColor : color} />
            ))}
            {valueLabel && (
              <LabelList
                dataKey="bar"
                position="top"
                offset={chartTokens.labelOffset}
                style={tickStyle}
                content={(props) => {
                  const index = typeof props.index === 'number' ? props.index : -1
                  const point = points[index]
                  if (point === undefined || point.hidden || point.value === null) return null
                  const x = Number(props.x ?? 0) + Number(props.width ?? 0) / 2
                  const y = Number(props.y ?? 0) - chartTokens.labelOffset
                  return (
                    <text x={x} y={y} textAnchor="middle" {...tickStyle}>
                      {valueLabel(point)}
                    </text>
                  )
                }}
              />
            )}
          </Bar>
          {showAverage && (
            <Line
              dataKey="average"
              type="monotone"
              stroke={colorTokens['--average-line']}
              strokeWidth={chartTokens.averageStroke}
              dot={false}
              activeDot={false}
              connectNulls={false}
              isAnimationActive={animate}
              animationDuration={CHART_ANIMATION_MS}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </ChartFrame>
  )
}
