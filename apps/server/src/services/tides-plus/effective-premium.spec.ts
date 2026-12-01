import { afterEach, describe, it, expect, vi } from 'vitest'
import { effectiveIsPremium } from './effective-premium'

const NOW = new Date('2026-07-14T00:00:00.000Z')

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[effectiveIsPremium]', () => {
  it('Given isPremium false and trialEndsAt null, should return false', () => {
    expect(
      effectiveIsPremium({ isPremium: false, trialEndsAt: null, foundingMember: false }, NOW),
    ).toBe(false)
  })

  it('Given isPremium false and a future trialEndsAt, should return true', () => {
    const trialEndsAt = new Date(NOW.getTime() + 24 * 60 * 60 * 1000)
    expect(
      effectiveIsPremium({ isPremium: false, trialEndsAt, foundingMember: false }, NOW),
    ).toBe(true)
  })

  it('Given isPremium false and a past trialEndsAt, should return false', () => {
    const trialEndsAt = new Date(NOW.getTime() - 24 * 60 * 60 * 1000)
    expect(
      effectiveIsPremium({ isPremium: false, trialEndsAt, foundingMember: false }, NOW),
    ).toBe(false)
  })

  it('Given trialEndsAt exactly at now, should return false (boundary is exclusive)', () => {
    expect(
      effectiveIsPremium({ isPremium: false, trialEndsAt: NOW, foundingMember: false }, NOW),
    ).toBe(false)
  })

  it('Given isPremium true and an expired trialEndsAt, should return true (the paid column wins)', () => {
    const trialEndsAt = new Date(NOW.getTime() - 24 * 60 * 60 * 1000)
    expect(
      effectiveIsPremium({ isPremium: true, trialEndsAt, foundingMember: false }, NOW),
    ).toBe(true)
  })

  it('Given isPremium false and an active trial, should return true (trial grants full access)', () => {
    const trialEndsAt = new Date(NOW.getTime() + 60 * 60 * 1000)
    expect(
      effectiveIsPremium({ isPremium: false, trialEndsAt, foundingMember: false }, NOW),
    ).toBe(true)
  })

  it('Given TIDES_PLUS_FREE_WHILE_SMALL is on and isPremium false with trialEndsAt null, should return true', () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'true')
    expect(
      effectiveIsPremium({ isPremium: false, trialEndsAt: null, foundingMember: false }, NOW),
    ).toBe(true)
  })

  it('Given TIDES_PLUS_FREE_WHILE_SMALL is on and isPremium false with a past trialEndsAt, should return true', () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'true')
    const trialEndsAt = new Date(NOW.getTime() - 24 * 60 * 60 * 1000)
    expect(
      effectiveIsPremium({ isPremium: false, trialEndsAt, foundingMember: false }, NOW),
    ).toBe(true)
  })

  it('Given TIDES_PLUS_FREE_WHILE_SMALL is unset, should behave exactly as before', () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', undefined)
    expect(
      effectiveIsPremium({ isPremium: false, trialEndsAt: null, foundingMember: false }, NOW),
    ).toBe(false)
  })

  it('Given foundingMember true, isPremium false and an expired trial, should return true', () => {
    const trialEndsAt = new Date(NOW.getTime() - 24 * 60 * 60 * 1000)
    expect(
      effectiveIsPremium({ isPremium: false, trialEndsAt, foundingMember: true }, NOW),
    ).toBe(true)
  })

  it('Given foundingMember true and trialEndsAt null, should return true', () => {
    expect(
      effectiveIsPremium({ isPremium: false, trialEndsAt: null, foundingMember: true }, NOW),
    ).toBe(true)
  })

  it('Given foundingMember false, isPremium false and no trial, should return false — the promise never grants on its own default', () => {
    expect(
      effectiveIsPremium({ isPremium: false, trialEndsAt: null, foundingMember: false }, NOW),
    ).toBe(false)
  })
})
