import type { Models } from '@tides/models'
import { describe, expect, it } from 'vitest'
import {
  cohortSentence,
  conversionText,
  largestDrop,
  precedenceText,
  reachedText,
  signupPoints,
  signupTooltip,
} from './growth-text'

const NOW = new Date(2026, 9, 19)

const activation: Models.AdminGrowth['activation'] = {
  minAgeDays: 14,
  cohortStart: '2026-09-19',
  cohortEnd: '2026-10-05',
  smallSample: true,
  steps: [
    { step: 'signed-up', count: 18, conversionPct: null },
    { step: 'onboarded', count: 16, conversionPct: 88.9 },
    { step: 'first-check-in', count: 13, conversionPct: 81.3 },
    { step: 'second-day', count: 7, conversionPct: 53.8 },
    { step: 'seventh-check-in', count: 4, conversionPct: 57.1 },
  ],
}

const growth = (series: Models.AdminDayCount[]): Models.AdminGrowth => ({
  asOf: '2026-10-19T12:00:00.000Z',
  range: 7,
  window: { startDay: '2026-10-07', endDay: '2026-10-19' },
  signups: { total: { value: 9, smallSample: true }, series },
  signInMethods: { precedence: ['apple', 'google', 'email', 'unknown'], counts: [] },
  languages: [],
  activation,
})

describe('[growth text]', () => {
  it('Given a sparse series, should fill every day and average the trailing week once it is full', () => {
    const points = signupPoints(growth([{ date: '2026-10-13', count: 7 }]), NOW)
    expect(points).toHaveLength(13)
    expect(points[5]).toMatchObject({ key: '2026-10-12', value: 0, average: null })
    expect(points[6]).toMatchObject({ key: '2026-10-13', label: '13 Oct', value: 7, average: 1 })
  })

  it('Given a day, should say its count and its average when there is one', () => {
    expect(signupTooltip({ key: 'd', label: '13 Oct', value: 3, average: 1.14 })).toEqual([
      '13 Oct',
      '3 new accounts',
      '7-day average 1.1',
    ])
    expect(signupTooltip({ key: 'd', label: '8 Oct', value: 1, average: null })).toEqual(['8 Oct', '1 new account'])
  })

  it('Given the server precedence, should name the order once', () => {
    expect(precedenceText(['apple', 'google', 'email', 'unknown'])).toBe(
      'An account that could use more than one method is counted once, in this order: Apple, Google, Email, Not known.',
    )
  })

  it('Given the matured cohort, should name it and its share at a step', () => {
    expect(cohortSentence(activation, NOW)).toBe(
      'The 18 accounts that joined 19 Sep to 5 Oct, old enough to have reached every step',
    )
    expect(reachedText(activation, 'onboarded', NOW)).toBe('89% of the 18 who joined 19 Sep to 5 Oct')
  })

  it('Given the step conversions, should find the lowest one below 100%', () => {
    expect(largestDrop(activation.steps)).toBe('second-day')
    expect(largestDrop(activation.steps.map((step) => ({ ...step, conversionPct: step.conversionPct && 100 })))).toBeNull()
  })

  it('Given a conversion, should read it against the step before', () => {
    expect(conversionText(81.3)).toBe('81% of the step before')
    expect(conversionText(null)).toBeNull()
  })
})
