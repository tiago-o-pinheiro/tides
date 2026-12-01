import { describe, expect, it } from 'vitest'
import { DomainError } from '../../../core/errors/domain-error'
import { assertCreateWindowBounds, utcOffsetSecondsOfDayRange } from './_resolve-day-range'

const DAY_MS = 24 * 60 * 60 * 1000

const NOW = new Date('2026-07-16T12:00:00.000Z')

const dayWindowAround = (moment: Date): { start: Date; end: Date } => {
  const start = new Date(
    Date.UTC(moment.getUTCFullYear(), moment.getUTCMonth(), moment.getUTCDate()),
  )
  return { start, end: new Date(start.getTime() + DAY_MS) }
}

const errorCodeOf = (fn: () => void): string => {
  try {
    fn()
  } catch (error) {
    if (error instanceof DomainError) return error.code
    throw error
  }
  throw new Error('expected DomainError')
}

describe('[assertCreateWindowBounds]', () => {
  it('Given a now-anchored create, should pass', () => {
    const range = dayWindowAround(NOW)
    expect(() => assertCreateWindowBounds(range, NOW, NOW)).not.toThrow()
  })

  it('Given an offline replay 3 days late, should pass', () => {
    const capturedAt = new Date(NOW.getTime() - 3 * DAY_MS)
    const range = dayWindowAround(capturedAt)
    expect(() => assertCreateWindowBounds(range, capturedAt, NOW)).not.toThrow()
  })

  it('Given a window whose start is 8 days old, should reject as out of bounds', () => {
    const capturedAt = new Date(NOW.getTime() - 8 * DAY_MS)
    const range = dayWindowAround(capturedAt)
    expect(errorCodeOf(() => assertCreateWindowBounds(range, capturedAt, NOW))).toBe(
      'DAY_RANGE_OUT_OF_BOUNDS',
    )
  })

  it('Given a far-future window, should reject as out of bounds', () => {
    const capturedAt = new Date(NOW.getTime() + 3 * DAY_MS)
    const range = dayWindowAround(capturedAt)
    expect(errorCodeOf(() => assertCreateWindowBounds(range, capturedAt, NOW))).toBe(
      'DAY_RANGE_OUT_OF_BOUNDS',
    )
  })

  it('Given a capturedAt outside the resolved window, should reject', () => {
    const range = dayWindowAround(NOW)
    const capturedAt = new Date(range.start.getTime() - 60 * 1000)
    expect(errorCodeOf(() => assertCreateWindowBounds(range, capturedAt, NOW))).toBe(
      'CAPTURED_AT_OUTSIDE_RANGE',
    )
  })

  it('Given an invalid capturedAt, should reject', () => {
    const range = dayWindowAround(NOW)
    expect(
      errorCodeOf(() => assertCreateWindowBounds(range, new Date('invalid'), NOW)),
    ).toBe('CAPTURED_AT_OUTSIDE_RANGE')
  })

  it("Given a timezone-shifted local day window ending up to 26h after now, should pass", () => {
    const start = new Date(NOW.getTime() - 60 * 1000)
    const range = { start, end: new Date(start.getTime() + DAY_MS) }
    expect(() => assertCreateWindowBounds(range, NOW, NOW)).not.toThrow()
  })
})

describe('[utcOffsetSecondsOfDayRange]', () => {
  it('Given a Madrid winter day window, should read one hour east of UTC', () => {
    const range = { start: new Date('2026-10-25T23:00:00.000Z'), end: new Date('2026-10-26T23:00:00.000Z') }
    expect(utcOffsetSecondsOfDayRange(range)).toBe(3600)
  })

  it('Given a São Paulo day window, should read three hours west of UTC', () => {
    const range = { start: new Date('2026-10-26T03:00:00.000Z'), end: new Date('2026-10-27T03:00:00.000Z') }
    expect(utcOffsetSecondsOfDayRange(range)).toBe(-10_800)
  })

  it('Given the server UTC day, should read no offset', () => {
    const range = { start: new Date('2026-10-26T00:00:00.000Z'), end: new Date('2026-10-27T00:00:00.000Z') }
    expect(utcOffsetSecondsOfDayRange(range)).toBe(0)
  })
})
