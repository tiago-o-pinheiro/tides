import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

vi.mock('../../../language', () => ({
  useTranslate: () => (id: string) => id,
  useLanguage: () => ({ language: 'en', setLanguage: vi.fn() }),
}))

import { useNatalContent, type UseNatalContentResult } from './use-natal-content'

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

const renderNatal = (user: Models.User | null): UseNatalContentResult => {
  let captured: UseNatalContentResult | undefined

  const Probe = () => {
    captured = useNatalContent(user)
    return null
  }

  act(() => {
    TestRenderer.create(createElement(Probe))
  })

  if (!captured) throw new Error('hook did not run')
  return captured
}

describe('[useNatalContent] no birth data', () => {
  it('Given a null user, should yield state "no-birth-data"', () => {
    expect(renderNatal(null).state).toBe('no-birth-data')
  })

  it('Given a user with no birthDate, should yield state "no-birth-data"', () => {
    const user = { ...baseUser, birthDate: null }
    expect(renderNatal(user).state).toBe('no-birth-data')
  })

  it('Given a user with a birthDate but no location, should yield state "no-birth-data"', () => {
    const user = {
      ...baseUser,
      birthDate: '1934-11-09',
      birthPlaceLat: null,
      birthPlaceLng: null,
      locationLat: null,
      locationLng: null,
    }
    expect(renderNatal(user).state).toBe('no-birth-data')
  })

  it('Given the complete birth package, should yield state "content"', () => {
    const user = {
      ...baseUser,
      birthDate: '1934-11-09',
      birthTime: '17:05',
      birthPlace: 'New York, NY',
      birthPlaceLat: 40.7128,
      birthPlaceLng: -74.006,
    }
    expect(renderNatal(user).state).toBe('content')
  })
})
