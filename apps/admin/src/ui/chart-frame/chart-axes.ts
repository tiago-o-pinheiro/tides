import { colorTokens, chartTokens, motionTokens } from '../../theme'

export const CHART_ANIMATION_MS = Number.parseInt(motionTokens['--duration-chart'], 10)

export const tickStyle = {
  fill: colorTokens['--ink-3'],
  fontSize: chartTokens.tickFontSize,
}

export const gridStroke = colorTokens['--rule']

export const baselineStroke = colorTokens['--baseline']

export const tooltipCursor = { fill: colorTokens['--chart-cursor'] }
