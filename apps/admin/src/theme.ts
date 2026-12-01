import { darkColors } from '@tides/styleguide/src/palette'

const hexToRgbChannels = (hex: string): string => {
  const digits = hex.replace('#', '')
  const channels = [0, 2, 4].map((start) => Number.parseInt(digits.slice(start, start + 2), 16))
  return channels.join(',')
}

const withAlpha = (hex: string, alpha: number): string => `rgba(${hexToRgbChannels(hex)},${alpha})`

const cream = darkColors.text.primary
const sage = darkColors.sage.hue
const attention = '#d99a6e'

export const colorTokens = {
  '--canvas': darkColors.background.base,
  '--plate': '#161d22',
  '--plate-raised': '#1c252b',
  '--ink': cream,
  '--ink-body': withAlpha(cream, 0.8),
  '--ink-2': darkColors.text.secondary,
  '--ink-3': darkColors.text.tertiary,
  '--ink-4': withAlpha(cream, 0.3),
  '--rule': withAlpha(cream, 0.07),
  '--rule-strong': withAlpha(cream, 0.12),
  '--baseline': withAlpha(cream, 0.3),
  '--pill-border': withAlpha(cream, 0.32),
  '--ghost': withAlpha(cream, 0.05),
  '--ghost-baseline': withAlpha(cream, 0.14),
  '--shimmer-low': withAlpha(cream, 0.04),
  '--shimmer-high': withAlpha(cream, 0.07),
  '--scrim': withAlpha(darkColors.background.base, 0.62),
  '--previous-period': withAlpha(cream, 0.2),
  '--cohort-line': withAlpha(cream, 0.22),
  '--average-line': withAlpha(cream, 0.8),
  '--chart-cursor': withAlpha(cream, 0.04),
  '--hatch-line': withAlpha(cream, 0.16),
  '--neutral-part': withAlpha(cream, 0.14),
  '--sage': sage,
  '--sage-wash': darkColors.sage.soft,
  '--sage-rest': darkColors.sage.emph,
  '--sage-ink': '#a7bbaf',
  '--data-1': '#9db8a7',
  '--data-2': '#e6c785',
  '--data-3': '#6a8bb6',
  '--data-4': '#ad8eab',
  '--data-5': '#67737c',
  '--attention': attention,
  '--attention-wash': withAlpha(attention, 0.18),
  '--cohort-1': '#1a2421',
  '--cohort-2': '#213029',
  '--cohort-3': '#293e34',
  '--cohort-4': '#324c3f',
  '--cohort-5': '#3c5c4b',
  '--cohort-6': '#476d58',
  '--bar-1': '#4e785f',
  '--bar-2': '#6f9580',
  '--bar-3': '#94b4a0',
  '--bar-4': '#c3d9ca',
  '--mood-bright': '#caa45e',
  '--mood-at-ease': '#7da691',
  '--mood-okay': '#a8b1b9',
  '--mood-restless': '#b07d57',
  '--mood-sad': '#7b8a9a',
  '--mood-unclassified': withAlpha(cream, 0.3),
} as const

export const motionTokens = {
  '--ease-out': 'cubic-bezier(0.22,0.61,0.36,1)',
  '--duration-hover': '120ms',
  '--duration-popover-in': '180ms',
  '--duration-popover-out': '120ms',
  '--duration-sheet-in': '260ms',
  '--duration-sheet-out': '220ms',
  '--duration-chart': '260ms',
  '--duration-shimmer': '1.6s',
  '--duration-spin': '1s',
} as const

export const breakpoints = { desktop: 1024 } as const

export const chartTokens = {
  tickFontSize: 12,
  tickGap: 8,
  yAxisWidth: 40,
  maxTicks: 5,
  barRadius: [2, 2, 0, 0] as [number, number, number, number],
  barCategoryGap: '24%',
  averageStroke: 1.5,
  shareStroke: 2,
  pooledStroke: 2.4,
  cohortStroke: 1,
  raisedStroke: 1.5,
  dash: '5 4',
  referenceDash: '3 3',
  diamond: 7,
  hatchSize: 7,
  hatchStroke: 3,
  labelOffset: 6,
  edgeInset: 24,
  moodAlphaFloor: 0.12,
  moodAlphaCeiling: 0.7,
  chartMarginTop: 8,
  labelledMarginTop: 20,
} as const
