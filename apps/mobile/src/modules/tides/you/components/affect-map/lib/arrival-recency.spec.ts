import { describe, expect, it } from 'vitest'
import {
  ARRIVAL_RECENCY_DAYS,
  dayKeysSinceCapture,
  isArrivalRecent,
} from './arrival-recency'

const MS_PER_DAY = 24 * 60 * 60 * 1000

const at = (isoLocalish: string): Date => new Date(isoLocalish)

describe('[arrival-recency]', () => {
  it('Given the window, should hold it at two day-keys', () => {
    expect(ARRIVAL_RECENCY_DAYS).toBe(2)
  })

  it('Given a capture at this instant, should measure zero day-keys', () => {
    const now = new Date()

    expect(dayKeysSinceCapture(now.toISOString(), now)).toBe(0)
  })

  it('Given a capture one civil day back, should measure one day-key', () => {
    const now = at('2026-08-28T12:00:00.000Z')
    const yesterday = new Date(now.getTime() - MS_PER_DAY).toISOString()

    expect(dayKeysSinceCapture(yesterday, now)).toBe(1)
  })

  it.each([0, 1, 2])(
    'Given a newest entry %i day-keys old, should read as recent',
    (days) => {
      const now = at('2026-08-28T12:00:00.000Z')
      const captured = new Date(now.getTime() - days * MS_PER_DAY).toISOString()

      expect(isArrivalRecent(captured, now)).toBe(true)
    },
  )

  it('Given a newest entry three day-keys old, should not read as recent', () => {
    const now = at('2026-08-28T12:00:00.000Z')
    const captured = new Date(now.getTime() - 3 * MS_PER_DAY).toISOString()

    expect(isArrivalRecent(captured, now)).toBe(false)
  })

  it('Given a capture dated ahead of now, should read as recent because the ceiling is not a band', () => {
    const now = at('2026-08-28T12:00:00.000Z')
    const captured = new Date(now.getTime() + 2 * MS_PER_DAY).toISOString()

    expect(dayKeysSinceCapture(captured, now)).toBeLessThan(0)
    expect(isArrivalRecent(captured, now)).toBe(true)
  })

  it('Given no capture, should not read as recent', () => {
    expect(isArrivalRecent(null)).toBe(false)
    expect(isArrivalRecent(undefined)).toBe(false)
  })

  it('Given an unparseable capture, should not read as recent', () => {
    expect(dayKeysSinceCapture('not-a-date', new Date())).toBeNull()
    expect(isArrivalRecent('not-a-date')).toBe(false)
  })
})
