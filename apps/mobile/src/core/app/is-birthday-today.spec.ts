import { describe, expect, it } from 'vitest'
import { isBirthdayToday } from './is-birthday-today'

describe('[is-birthday-today] isBirthdayToday', () => {
  it('Given a birthDate matching today, should be true', () => {
    const now = new Date('2026-07-16T09:00:00')
    expect(isBirthdayToday('1992-07-16', now)).toBe(true)
  })

  it('Given a birthDate not matching today, should be false', () => {
    const now = new Date('2026-07-16T09:00:00')
    expect(isBirthdayToday('1992-03-14', now)).toBe(false)
  })

  it('Given null, should be false', () => {
    expect(isBirthdayToday(null)).toBe(false)
  })

  it('Given undefined, should be false', () => {
    expect(isBirthdayToday(undefined)).toBe(false)
  })

  it('Given an empty string, should be false', () => {
    expect(isBirthdayToday('')).toBe(false)
  })

  it('Given a malformed date string, should be false', () => {
    expect(isBirthdayToday('not-a-date')).toBe(false)
  })

  it('Given a Feb-29 birthday in a leap year, should be true on Feb 29', () => {
    const now = new Date('2028-02-29T09:00:00')
    expect(isBirthdayToday('2000-02-29', now)).toBe(true)
  })

  it('Given a Feb-29 birthday in a non-leap year, should surface on Feb 28', () => {
    const now = new Date('2026-02-28T09:00:00')
    expect(isBirthdayToday('2000-02-29', now)).toBe(true)
  })

  it('Given a Feb-29 birthday in a non-leap year, should not surface on Mar 1', () => {
    const now = new Date('2026-03-01T09:00:00')
    expect(isBirthdayToday('2000-02-29', now)).toBe(false)
  })

  it('Given a local time near midnight, should stay in the local calendar day', () => {
    const now = new Date('2026-07-16T23:45:00')
    expect(isBirthdayToday('1990-07-16', now)).toBe(true)
    expect(isBirthdayToday('1990-07-17', now)).toBe(false)
  })
})
