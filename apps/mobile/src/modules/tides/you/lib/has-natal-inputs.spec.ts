import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { hasNatalInputs, readNatalInputs } from './has-natal-inputs'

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

describe('[hasNatalInputs]', () => {
  it('Given a null user, should be false', () => {
    expect(hasNatalInputs(null)).toBe(false)
  })

  it('Given no birthDate, should be false even with a location', () => {
    const user = {
      ...baseUser,
      birthDate: null,
      birthPlaceLat: 40.7128,
      birthPlaceLng: -74.006,
    }
    expect(hasNatalInputs(user)).toBe(false)
  })

  it('Given a birthDate but no lat/lng anywhere, should be false', () => {
    const user = {
      ...baseUser,
      birthDate: '1934-11-09',
      birthPlaceLat: null,
      birthPlaceLng: null,
      locationLat: null,
      locationLng: null,
    }
    expect(hasNatalInputs(user)).toBe(false)
  })

  it('Given the full input shape (birthDate + birthPlace lat/lng + birthTime), should be true', () => {
    const user = {
      ...baseUser,
      birthDate: '1934-11-09',
      birthTime: '14:30',
      birthPlace: 'New York, NY',
      birthPlaceLat: 40.7128,
      birthPlaceLng: -74.006,
    }
    expect(hasNatalInputs(user)).toBe(true)
  })

  it('Given birth date and current location but no birth time or persisted place, should be false', () => {
    const user = {
      ...baseUser,
      birthDate: '1934-11-09',
      birthTime: null,
      birthPlaceLat: null,
      birthPlaceLng: null,
      locationLat: 41.3874,
      locationLng: 2.1686,
    }
    expect(hasNatalInputs(user)).toBe(false)
  })
})

describe('[readNatalInputs] birthLocationIsFallback', () => {
  it('Given a real birthPlace lat/lng, should be false', () => {
    const user = {
      ...baseUser,
      birthDate: '1934-11-09',
      birthTime: '14:30',
      birthPlace: 'New York, NY',
      birthPlaceLat: 40.7128,
      birthPlaceLng: -74.006,
    }
    expect(readNatalInputs(user)?.birthLocationIsFallback).toBe(false)
  })

  it('Given no birthPlace and only a current-location substitute, should return null', () => {
    const user = {
      ...baseUser,
      birthDate: '1934-11-09',
      birthTime: '14:30',
      birthPlaceLat: null,
      birthPlaceLng: null,
      locationLat: 41.3874,
      locationLng: 2.1686,
    }
    expect(readNatalInputs(user)).toBeNull()
  })

  it('Given a real birthPlace even alongside a different current location, should still be false', () => {
    const user = {
      ...baseUser,
      birthDate: '1934-11-09',
      birthTime: '14:30',
      birthPlace: 'New York, NY',
      birthPlaceLat: 40.7128,
      birthPlaceLng: -74.006,
      locationLat: 41.3874,
      locationLng: 2.1686,
    }
    const inputs = readNatalInputs(user)
    expect(inputs?.birthLocationIsFallback).toBe(false)
    expect(inputs?.birthLocation).toEqual({ lat: 40.7128, lng: -74.006 })
  })
})
