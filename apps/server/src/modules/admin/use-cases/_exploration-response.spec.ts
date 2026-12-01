import { describe, expect, it } from 'vitest'
import type { ExplorationAggregate } from '../types/admin-exploration.types'
import { explorationPeriod, explorationTrend } from './_exploration-response'

const row = (overrides: Partial<ExplorationAggregate>): ExplorationAggregate => ({
  kind: 'total',
  period: 'current',
  date: null,
  sign: null,
  mood: null,
  observations: 0,
  users: 0,
  ...overrides,
})

describe('[explorationPeriod]', () => {
  it('Given weighted check-ins and unknown moods, should retain observation and distinct-person denominators separately', () => {
    const period = explorationPeriod(
      [
        row({ observations: 30, users: 22 }),
        row({ kind: 'mood', mood: 0, observations: 12, users: 10 }),
        row({ kind: 'mood', mood: 4, observations: 13, users: 8 }),
        row({ kind: 'mood', observations: 5, users: 4 }),
        row({ kind: 'sign', sign: 'aries', observations: 16, users: 12 }),
        row({ kind: 'sign', sign: 'taurus', observations: 9, users: 6 }),
        row({ kind: 'sign', sign: 'unknown', observations: 5, users: 4 }),
      ],
      undefined,
      'current',
    )
    expect(period.observations).toBe(30)
    expect(period.distinctUsers).toBe(22)
    expect(period.classifiedMoodObservations).toBe(25)
    expect(period.moods.find((bucket) => bucket.mood === 'unknown')).toEqual({
      mood: 'unknown',
      count: 5,
      pct: 16.7,
    })
    expect(period.signEligibleUsers).toBe(18)
    expect(period.signs.find((bucket) => bucket.sign === 'aries')).toEqual({
      sign: 'aries',
      count: 12,
      pct: 66.7,
    })
    expect(period.signs.find((bucket) => bucket.sign === 'unknown')).toEqual({
      sign: 'unknown',
      count: 4,
      pct: null,
    })
  })

  it('Given 9 and 10 distinct contributors, should suppress the whole small sign row even if it has many check-ins', () => {
    const result = explorationPeriod(
      [
        row({ kind: 'sign', sign: 'aries', observations: 90, users: 9 }),
        row({ kind: 'cross', sign: 'aries', mood: 4, observations: 90, users: 9 }),
        row({ kind: 'sign', sign: 'taurus', observations: 20, users: 10 }),
        row({ kind: 'cross', sign: 'taurus', mood: 1, observations: 15, users: 8 }),
        row({ kind: 'cross', sign: 'taurus', mood: null, observations: 5, users: 2 }),
      ],
      undefined,
      'current',
    )
    expect(result.moodBySign.find((entry) => entry.sign === 'aries')).toEqual({
      sign: 'aries',
      observations: 90,
      distinctUsers: 9,
      suppressed: true,
      cells: null,
    })
    const visible = result.moodBySign.find((entry) => entry.sign === 'taurus')!
    expect(visible.suppressed).toBe(false)
    expect(visible.cells!.find((cell) => cell.mood === 'at-ease')).toEqual({
      mood: 'at-ease',
      count: 15,
      pct: 75,
    })
    expect(visible.cells!.find((cell) => cell.mood === 'unknown')?.pct).toBe(25)
  })

  it('Given previous-period small samples, should apply the same suppression independently', () => {
    const rows = [
      row({ kind: 'sign', sign: 'aries', users: 15, observations: 15 }),
      row({ kind: 'sign', period: 'previous', sign: 'aries', users: 2, observations: 2 }),
    ]
    expect(explorationPeriod(rows, undefined, 'previous').moodBySign[0]?.cells).toBeNull()
    expect(explorationPeriod(rows, undefined, 'current').moodBySign[0]?.suppressed).toBe(false)
  })

  it('Given a two-minute activation median, should preserve its precision for minute-level display', () => {
    const result = explorationPeriod(
      [],
      {
        period: 'current',
        firstTimeWriters: 1,
        returningWriters: 0,
        signedUp: 1,
        onboarded: 1,
        firstCheckIn: 1,
        medianHoursToFirstCheckIn: 2 / 60,
      },
      'current',
    )
    expect(result.signupCohort.medianHoursToFirstCheckIn).toBe(2 / 60)
    expect(result.signupCohort.medianHoursToFirstCheckIn! * 60).toBe(2)
  })

  it('Given an empty period, should report unavailable percentages and median rather than NaN or a false mood', () => {
    const result = explorationPeriod([], undefined, 'current')
    expect(result.observations).toBe(0)
    expect(result.moods.every((bucket) => bucket.count === 0 && bucket.pct === null)).toBe(true)
    expect(result.signs.every((bucket) => bucket.count === 0 && bucket.pct === null)).toBe(true)
    expect(result.signupCohort.medianHoursToFirstCheckIn).toBeNull()
  })
})

describe('[explorationTrend]', () => {
  it('Given daily observations, should zero-fill only dates in the requested window with explicit daily denominators', () => {
    const result = explorationTrend(
      [
        row({ kind: 'day', date: '2026-09-18', observations: 2, users: 2 }),
        row({ kind: 'day-mood', date: '2026-09-18', mood: 3, observations: 1, users: 1 }),
        row({ kind: 'day-mood', date: '2026-09-18', observations: 1, users: 1 }),
        row({ kind: 'day', date: '2026-09-20', observations: 10, users: 10 }),
      ],
      new Date('2026-09-18'),
      2,
    )
    expect(result.map((day) => day.date)).toEqual(['2026-09-18', '2026-09-19'])
    expect(result[0]?.moods.find((bucket) => bucket.mood === 'restless')?.pct).toBe(50)
    expect(result[1]?.observations).toBe(0)
    expect(result[1]?.moods.every((bucket) => bucket.pct === null)).toBe(true)
  })
})
