import type { Models } from '@tides/models'
import { describe, expect, it } from 'vitest'
import { EXACT_DAYS, exactDayText, overallDays, overallSub, overallValue } from './exact-days'

const cohort: Models.AdminRetentionCohort = {
  cohortWeek: '2026-W40',
  size: 9,
  day2Pct: 33.3,
  day7Pct: 0,
  day30Pct: 0,
  day2Retained: 3,
  day2Eligible: 9,
  day7Retained: 0,
  day7Eligible: 9,
  day30Retained: 0,
  day30Eligible: 0,
}

describe('[exact days]', () => {
  it('Given a cohort, should count each day against who was eligible, and wait when no one was', () => {
    expect(EXACT_DAYS.map((exact) => exactDayText(cohort, exact))).toEqual(['3 of 9', '0 of 9', 'not yet'])
  })

  it('Given the overall returns, should keep the denominator beside the share', () => {
    const retention = {
      cohorts: [],
      overallDay2Pct: 35.07,
      overallDay7Pct: 20,
      overallDay30Pct: 12.8,
      overallDay2Retained: 74,
      overallDay2Eligible: 211,
      overallDay7Retained: 41,
      overallDay7Eligible: 205,
      overallDay30Retained: 22,
      overallDay30Eligible: 172,
    }
    const [dayTwo] = overallDays(retention)
    expect(dayTwo && overallValue(dayTwo)).toBe('35')
    expect(dayTwo && overallSub(dayTwo)).toBe('74 of 211 eligible')
  })
})
