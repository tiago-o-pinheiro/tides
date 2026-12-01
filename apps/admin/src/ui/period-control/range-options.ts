import type { Models } from '@tides/models'
import type { PeriodOption } from './period-control'

const RANGE_LABELS: Record<Models.AdminRange, string> = {
  7: '7 days',
  30: '30 days',
  90: '90 days',
  365: '12 months',
}

export const rangeOptions = (
  ranges: readonly Models.AdminRange[],
): Array<PeriodOption<Models.AdminRange>> =>
  ranges.map((range) => ({ value: range, label: RANGE_LABELS[range] }))

export const rangeLabel = (range: Models.AdminRange): string => RANGE_LABELS[range]

export const rangeText = (range: Models.AdminRange): string => `the past ${RANGE_LABELS[range]}`
