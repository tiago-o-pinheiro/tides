import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { resolveHasCheckIns } from './resolve-has-check-ins'

const baseUser: Models.User = {
  id: 'user-1',
  email: 'someone@example.com',
  language: 'en',
  theme: 'dark',
  createdAt: '2026-01-01T00:00:00.000Z',
  locationLabel: null,
  locationLat: null,
  locationLng: null,
  birthDate: null,
  birthTime: null,
  birthPlace: null,
  birthPlaceLat: null,
  birthPlaceLng: null,
  name: null,
  onboardedAt: null,
  natalChart: null,
  aiReflectionsEnabled: true,
  resurfacingEnabled: true,
  astrologyEnabled: true,
  isPremium: false,
  trialEndsAt: null,
  paywallEnabled: false,
  questionsEnabled: false,
  entryCount: 0,
  reflectionLens: 'gestalt',
}

describe('[resolveHasCheckIns]', () => {
  it('Given a fresh install of a returning user, should read the profile entry count when nothing local knows about their entries', () => {
    const returning = { ...baseUser, entryCount: 412 }
    expect(resolveHasCheckIns(returning, false, 0)).toBe(true)
  })

  it('Given an account the server holds no entries for, should stay false with nothing local either', () => {
    expect(resolveHasCheckIns(baseUser, false, 0)).toBe(false)
  })

  it("Given today's entry present, should be true even with an unhydrated profile count", () => {
    expect(resolveHasCheckIns(baseUser, true, 0)).toBe(true)
  })

  it('Given the gathering high-water record above zero, should be true with no profile count', () => {
    expect(resolveHasCheckIns(baseUser, false, 3)).toBe(true)
  })

  it('Given a cached profile written before entryCount shipped, should fall back to the local arms rather than throw', () => {
    const { entryCount: _entryCount, ...legacy } = baseUser
    expect(resolveHasCheckIns(legacy as Models.User, false, 0)).toBe(false)
    expect(resolveHasCheckIns(legacy as Models.User, true, 0)).toBe(true)
  })

  it('Given no user and nothing local, should be false', () => {
    expect(resolveHasCheckIns(null, false, 0)).toBe(false)
  })
})
