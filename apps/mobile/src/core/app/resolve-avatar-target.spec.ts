import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { resolveAvatarTarget } from './resolve-avatar-target'

const baseUser: Models.User = {
  id: 'user-1',
  email: 'someone@example.com',
  language: 'en',
  theme: 'dark',
  createdAt: '2026-01-01T00:00:00.000Z',
  locationLabel: null,
  locationLat: null,
  locationLng: null,
  birthDate: '1990-05-14',
  birthTime: '12:00',
  birthPlace: 'New York, NY',
  birthPlaceLat: 40.7128,
  birthPlaceLng: -74.006,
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

describe('[resolveAvatarTarget]', () => {
  it('Given natal inputs and the astrology layer on, should target You', () => {
    expect(resolveAvatarTarget(baseUser, true, false)).toBe('you')
  })

  it('Given natal inputs but the astrology layer off, should target You when check-ins exist', () => {
    expect(resolveAvatarTarget(baseUser, false, true)).toBe('you')
  })

  it('Given natal inputs, the astrology layer off and no check-ins, should target Settings', () => {
    expect(resolveAvatarTarget(baseUser, false, false)).toBe('settings')
  })

  it('Given check-ins but no birth data, should target You', () => {
    const user = { ...baseUser, birthDate: null }
    expect(resolveAvatarTarget(user, true, true)).toBe('you')
    expect(resolveAvatarTarget(user, false, true)).toBe('you')
  })

  it('Given no check-ins and no birth data, should target Settings', () => {
    const user = { ...baseUser, birthDate: null }
    expect(resolveAvatarTarget(user, true, false)).toBe('settings')
    expect(resolveAvatarTarget(user, false, false)).toBe('settings')
  })

  it('Given the astrology layer on but no natal inputs and no check-ins, should target Settings', () => {
    const user = { ...baseUser, birthDate: null }
    expect(resolveAvatarTarget(user, true, false)).toBe('settings')
  })

  it('Given birth data without a usable place, should fall back on the check-in predicate', () => {
    const chartless = { ...baseUser, birthPlaceLat: null, birthPlaceLng: null }
    expect(resolveAvatarTarget(chartless, true, false)).toBe('settings')
    expect(resolveAvatarTarget(chartless, true, true)).toBe('you')
  })

  it('Given a null user, should target Settings whatever else is true', () => {
    expect(resolveAvatarTarget(null, true, true)).toBe('settings')
    expect(resolveAvatarTarget(null, false, false)).toBe('settings')
  })
})
