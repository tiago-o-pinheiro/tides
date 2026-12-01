import type { Models } from '@tides/models'
import { formatCount } from '../../core/format'

export const EXACT_DAYS = [
  { day: 2, retained: 'day2Retained', eligible: 'day2Eligible' },
  { day: 7, retained: 'day7Retained', eligible: 'day7Eligible' },
  { day: 30, retained: 'day30Retained', eligible: 'day30Eligible' },
] as const

export type ExactDay = (typeof EXACT_DAYS)[number]

export const exactDayText = (cohort: Models.AdminRetentionCohort, exact: ExactDay): string => {
  const eligible = cohort[exact.eligible]
  if (eligible === 0) return 'not yet'
  return `${formatCount(cohort[exact.retained])} of ${formatCount(eligible)}`
}

export interface OverallDay {
  day: number
  retained: number
  eligible: number
  pct: number
}

export const overallDays = (retention: Models.AdminRetention): OverallDay[] => [
  { day: 2, retained: retention.overallDay2Retained, eligible: retention.overallDay2Eligible, pct: retention.overallDay2Pct },
  { day: 7, retained: retention.overallDay7Retained, eligible: retention.overallDay7Eligible, pct: retention.overallDay7Pct },
  { day: 30, retained: retention.overallDay30Retained, eligible: retention.overallDay30Eligible, pct: retention.overallDay30Pct },
]

export const overallSub = (overall: OverallDay): string =>
  `${formatCount(overall.retained)} of ${formatCount(overall.eligible)} eligible`

export const overallValue = (overall: OverallDay): string => formatCount(Math.round(overall.pct))
