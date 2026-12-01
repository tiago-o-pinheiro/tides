import { describe, it, expect } from 'vitest'
import {
  aggregateCohorts,
  computeUserRetention,
  isoWeekStartKey,
  toUtcDayKey,
} from './report-retention-logic'

const asOf = '2026-07-22'

describe('[toUtcDayKey]', () => {
  it('Given a UTC timestamp, should return its YYYY-MM-DD calendar day', () => {
    expect(toUtcDayKey('2026-07-01T23:30:00.000Z')).toBe('2026-07-01')
  })
})

describe('[isoWeekStartKey]', () => {
  it('Given a Wednesday, should return the ISO Monday of that week', () => {
    expect(isoWeekStartKey('2026-07-22')).toBe('2026-07-20')
  })

  it('Given a Monday, should return the same day', () => {
    expect(isoWeekStartKey('2026-07-20')).toBe('2026-07-20')
  })

  it('Given a Sunday, should return the preceding Monday', () => {
    expect(isoWeekStartKey('2026-07-19')).toBe('2026-07-13')
  })
})

describe('[computeUserRetention]', () => {
  it('Given entries on offsets 1, 2, 7 and 30, should flag every exact-day return', () => {
    const result = computeUserRetention(
      {
        userCreatedAt: '2026-06-01T09:00:00.000Z',
        entryDays: ['2026-06-01', '2026-06-02', '2026-06-03', '2026-06-08', '2026-07-01'],
      },
      asOf,
    )
    expect(result.d1).toBe(true)
    expect(result.d2).toBe(true)
    expect(result.d7).toBe(true)
    expect(result.d30).toBe(true)
    expect(result.week1Active).toBe(true)
    expect(result.month1Active).toBe(true)
    expect(result.entryCount).toBe(5)
  })

  it('Given a user with zero entries, should return all-false flags and null last entry', () => {
    const result = computeUserRetention(
      { userCreatedAt: '2026-06-01T00:00:00.000Z', entryDays: [] },
      asOf,
    )
    expect(result.entryCount).toBe(0)
    expect(result.d1).toBe(false)
    expect(result.week1Active).toBe(false)
    expect(result.month1Active).toBe(false)
    expect(result.lastEntryDay).toBeNull()
    expect(result.lastEntryAgeDays).toBeNull()
  })

  it('Given only signup-day entries, should count no returns but stay week/month inactive', () => {
    const result = computeUserRetention(
      { userCreatedAt: '2026-06-01T12:00:00.000Z', entryDays: ['2026-06-01'] },
      asOf,
    )
    expect(result.d1).toBe(false)
    expect(result.week1Active).toBe(false)
    expect(result.month1Active).toBe(false)
    expect(result.entryCount).toBe(1)
    expect(result.lastEntryDay).toBe('2026-06-01')
  })

  it('Given a week-1 entry not on an exact D-cell, should flag week1Active only', () => {
    const result = computeUserRetention(
      { userCreatedAt: '2026-06-01T00:00:00.000Z', entryDays: ['2026-06-04'] },
      asOf,
    )
    expect(result.d1).toBe(false)
    expect(result.d2).toBe(false)
    expect(result.d7).toBe(false)
    expect(result.week1Active).toBe(true)
    expect(result.month1Active).toBe(false)
  })

  it('Given entries predating signup, should ignore negative offsets for return cells', () => {
    const result = computeUserRetention(
      { userCreatedAt: '2026-06-10T00:00:00.000Z', entryDays: ['2026-06-01', '2026-06-11'] },
      asOf,
    )
    expect(result.d1).toBe(true)
    expect(result.week1Active).toBe(true)
    expect(result.month1Active).toBe(false)
    expect(result.entryCount).toBe(2)
    expect(result.lastEntryDay).toBe('2026-06-11')
  })

  it('Given a last entry, should compute its age relative to the report date', () => {
    const result = computeUserRetention(
      { userCreatedAt: '2026-07-01T00:00:00.000Z', entryDays: ['2026-07-20'] },
      asOf,
    )
    expect(result.lastEntryAgeDays).toBe(2)
  })

  it('Given entries on offsets 1, 2, 7 and 30 in a fully mature cohort, should mark every metric mature', () => {
    const result = computeUserRetention(
      {
        userCreatedAt: '2026-06-01T09:00:00.000Z',
        entryDays: ['2026-06-01', '2026-06-02', '2026-06-03', '2026-06-08', '2026-07-01'],
      },
      asOf,
    )
    expect(result.d1Mature).toBe(true)
    expect(result.d2Mature).toBe(true)
    expect(result.d7Mature).toBe(true)
    expect(result.d30Mature).toBe(true)
    expect(result.week1Mature).toBe(true)
    expect(result.month1Mature).toBe(true)
  })

  it('Given a user who signed up 3 days before asOf, should mature D1/D2 but not D7/D30', () => {
    const result = computeUserRetention(
      { userCreatedAt: '2026-07-19T00:00:00.000Z', entryDays: ['2026-07-20'] },
      asOf,
    )
    expect(result.cohortAgeDays).toBe(3)
    expect(result.d1Mature).toBe(true)
    expect(result.d2Mature).toBe(true)
    expect(result.d7Mature).toBe(false)
    expect(result.d30Mature).toBe(false)
    expect(result.week1Mature).toBe(false)
    expect(result.month1Mature).toBe(false)
    expect(result.d1).toBe(true)
  })

  it('Given a signup exactly N days before asOf, should mature that boundary exactly, not one day early or late', () => {
    const exactlySeven = computeUserRetention(
      { userCreatedAt: '2026-07-15T00:00:00.000Z', entryDays: [] },
      asOf,
    )
    expect(exactlySeven.cohortAgeDays).toBe(7)
    expect(exactlySeven.d7Mature).toBe(true)
    expect(exactlySeven.week1Mature).toBe(true)

    const oneShortOfSeven = computeUserRetention(
      { userCreatedAt: '2026-07-16T00:00:00.000Z', entryDays: [] },
      asOf,
    )
    expect(oneShortOfSeven.cohortAgeDays).toBe(6)
    expect(oneShortOfSeven.d7Mature).toBe(false)
    expect(oneShortOfSeven.week1Mature).toBe(false)
  })
})

describe('[aggregateCohorts]', () => {
  it('Given users across two signup weeks, should group weekly and sum a global row', () => {
    const users = [
      computeUserRetention(
        { userCreatedAt: '2026-06-01T00:00:00.000Z', entryDays: ['2026-06-02'] },
        asOf,
      ),
      computeUserRetention(
        { userCreatedAt: '2026-06-03T00:00:00.000Z', entryDays: ['2026-06-10'] },
        asOf,
      ),
      computeUserRetention(
        { userCreatedAt: '2026-06-15T00:00:00.000Z', entryDays: [] },
        asOf,
      ),
    ]

    const report = aggregateCohorts(users)

    expect(report.global.cohortSize).toBe(3)
    expect(report.global.d1).toBe(1)
    expect(report.global.d7).toBe(1)
    expect(report.global.week1Active).toBe(2)
    expect(report.weekly).toHaveLength(2)
    const [firstWeek, secondWeek] = report.weekly
    expect(firstWeek?.label).toBe('2026-06-01')
    expect(firstWeek?.cohortSize).toBe(2)
    expect(secondWeek?.label).toBe('2026-06-15')
    expect(secondWeek?.cohortSize).toBe(1)
  })

  it('Given a fully mature cohort, should set every metric denominator equal to cohort size (regression)', () => {
    const users = [
      computeUserRetention(
        { userCreatedAt: '2026-06-01T00:00:00.000Z', entryDays: ['2026-06-02'] },
        asOf,
      ),
      computeUserRetention(
        { userCreatedAt: '2026-06-03T00:00:00.000Z', entryDays: ['2026-06-10'] },
        asOf,
      ),
    ]

    const { global } = aggregateCohorts(users)

    expect(global.d1Denom).toBe(global.cohortSize)
    expect(global.d2Denom).toBe(global.cohortSize)
    expect(global.d7Denom).toBe(global.cohortSize)
    expect(global.d30Denom).toBe(global.cohortSize)
    expect(global.week1Denom).toBe(global.cohortSize)
    expect(global.month1Denom).toBe(global.cohortSize)
    expect(global.d1).toBe(1)
    expect(global.d7).toBe(1)
    expect(global.week1Active).toBe(2)
  })

  it('Given a cohort entirely too young for D30, should report a zero denominator, not a false 0%', () => {
    const users = [
      computeUserRetention(
        { userCreatedAt: '2026-07-19T00:00:00.000Z', entryDays: ['2026-07-20'] },
        asOf,
      ),
      computeUserRetention(
        { userCreatedAt: '2026-07-20T00:00:00.000Z', entryDays: [] },
        asOf,
      ),
    ]

    const { global } = aggregateCohorts(users)

    expect(global.cohortSize).toBe(2)
    expect(global.d30Denom).toBe(0)
    expect(global.d30).toBe(0)
    expect(global.month1Denom).toBe(0)
    expect(global.d1Denom).toBe(2)
    expect(global.d1).toBe(1)
  })

  it('Given a mix of mature and immature users for D30, should aggregate the global row on mature users only', () => {
    const matureReturner = computeUserRetention(
      { userCreatedAt: '2026-06-01T00:00:00.000Z', entryDays: ['2026-07-01'] },
      asOf,
    )
    const immatureNonReturner = computeUserRetention(
      { userCreatedAt: '2026-07-20T00:00:00.000Z', entryDays: [] },
      asOf,
    )

    const { global } = aggregateCohorts([matureReturner, immatureNonReturner])

    expect(global.cohortSize).toBe(2)
    expect(global.d30Denom).toBe(1)
    expect(global.d30).toBe(1)
  })
})
