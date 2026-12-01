import { describe, expect, it } from 'vitest'
import { isSameLocalDay } from './same-local-day'

describe('[isSameLocalDay]', () => {
  const now = new Date(2026, 9, 15, 21, 40)

  it('Given a time earlier on the same local day, should be today', () => {
    expect(isSameLocalDay(new Date(2026, 9, 15, 0, 5).toISOString(), now)).toBe(true)
  })

  it('Given the evening before, should not be today', () => {
    expect(isSameLocalDay(new Date(2026, 9, 14, 23, 55).toISOString(), now)).toBe(false)
  })

  it('Given an unreadable date, should not be today', () => {
    expect(isSameLocalDay('not a date', now)).toBe(false)
  })
})
