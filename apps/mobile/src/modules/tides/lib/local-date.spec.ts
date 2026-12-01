import { describe, expect, it } from 'vitest'
import { localDateString, localEpochDay } from './local-date'

describe('[localDateString]', () => {
  it('Given a single-digit month and day, should zero-pad them', () => {
    expect(localDateString(new Date(2026, 2, 5, 23, 59))).toBe('2026-03-05')
  })

  it('Given a double-digit month and day, should keep them as they are', () => {
    expect(localDateString(new Date(2026, 11, 31, 0, 1))).toBe('2026-12-31')
  })
})

describe('[localEpochDay]', () => {
  it('Given two instants on the same local day, should return the same day number', () => {
    expect(localEpochDay(new Date(2026, 5, 10, 0, 1))).toBe(localEpochDay(new Date(2026, 5, 10, 23, 59)))
  })

  it('Given consecutive local days, should differ by one', () => {
    expect(localEpochDay(new Date(2026, 5, 11, 12)) - localEpochDay(new Date(2026, 5, 10, 12))).toBe(1)
  })

  it('Given the unix epoch day in UTC calendar terms, should return zero', () => {
    expect(localEpochDay(new Date(1970, 0, 1, 12))).toBe(0)
  })
})
