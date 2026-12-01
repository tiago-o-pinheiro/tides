import type { Models } from '@tides/models'
import { describe, expect, it } from 'vitest'
import { MOODS, cellAlpha, columnMaxima, moodMix, moodMixValue, pointsChange, windowText } from './mood-sky-text'

const period = (counts: Partial<Record<Models.AdminExplorationMoodKey, number>>): Models.AdminExplorationPeriod => {
  const observations = Object.values(counts).reduce((sum, count) => sum + count, 0)
  return {
    observations,
    distinctUsers: observations,
    classifiedMoodObservations: observations - (counts['unknown'] ?? 0),
    signEligibleUsers: 0,
    firstTimeWriters: 0,
    returningWriters: 0,
    signupCohort: { signedUp: 0, onboarded: 0, firstCheckIn: 0, medianHoursToFirstCheckIn: null },
    moods: MOODS.flatMap(({ key }) => {
      const count = counts[key]
      return count === undefined ? [] : [{ mood: key, count, pct: (count / observations) * 100 }]
    }),
    signs: [],
    moodBySign: [],
  }
}

describe('[Mood & sky text]', () => {
  it('Given a window ending at midnight, should name the last full day, in UTC', () => {
    const now = new Date('2026-10-19T12:00:00.000Z')
    expect(
      windowText(
        { start: '2026-09-19T00:00:00.000Z', end: '2026-10-19T00:00:00.000Z', previousStart: '2026-08-20T00:00:00.000Z' },
        now,
      ),
    ).toBe('19 Sep to 18 Oct, UTC')
  })

  it('Given shares now and before, should write the change in points', () => {
    expect(pointsChange(14, 7.5)).toBe('+7 pts')
    expect(pointsChange(9.3, 12.5)).toBe('−3 pts')
    expect(pointsChange(20, 20.2)).toBe('no change')
    expect(pointsChange(20, null)).toBeNull()
  })

  it('Given the mood scale, should keep its order and scale bars and ticks to the largest share either side', () => {
    const { rows, denominator } = moodMix(period({ sad: 1, bright: 3 }), period({ bright: 1, sad: 1 }))
    expect(rows.map((row) => row.key)).toEqual(['bright', 'at-ease', 'okay', 'restless', 'sad', 'unknown'])
    expect(denominator).toBe(3)
    const [bright] = rows
    expect(bright).toMatchObject({ count: 3, share: 75, tick: 50 / 75, change: '+25 pts' })
    expect(bright && moodMixValue(bright)).toBe('75% · +25 pts')
  })

  it('Given no previous period, should leave out the tick and the change', () => {
    const { rows } = moodMix(period({ okay: 2 }), period({}))
    const okay = rows.find((row) => row.key === 'okay')
    expect(okay).toMatchObject({ tick: null, change: null })
    expect(okay && moodMixValue(okay)).toBe('100%')
  })

  it('Given each mood column, should tint from the floor at 0% to the ceiling at the column maximum', () => {
    expect(cellAlpha(0, 40)).toBeCloseTo(0.12)
    expect(cellAlpha(40, 40)).toBeCloseTo(0.7)
    expect(cellAlpha(5, 0)).toBeCloseTo(0.12)
    const maxima = columnMaxima([
      { sign: 'leo', distinctUsers: 12, observations: 12, suppressed: false, cells: [{ mood: 'okay', count: 6, pct: 50 }] },
      { sign: 'virgo', distinctUsers: 3, observations: 3, suppressed: true, cells: null },
    ])
    expect(maxima['okay']).toBe(50)
    expect(maxima['sad']).toBe(0)
  })
})
