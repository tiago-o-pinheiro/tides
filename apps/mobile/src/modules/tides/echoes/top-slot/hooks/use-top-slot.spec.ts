import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  carried: true,
  isPremium: false,
  astrologyEnabled: true,
  hasNatal: true,
  status: 'absent' as 'pending' | 'ready' | 'absent',
  horoscope: null as Models.InsightItem | null,
  horoscopeEnabled: null as boolean | null,
  retried: 0,
}))

vi.mock('react-native', () => ({}))

vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: () => mocks.carried,
}))

vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => true,
}))

vi.mock('../../../../../core/services/auth', () => ({
  useAuth: () => ({
    user: {
      astrologyEnabled: mocks.astrologyEnabled,
      birthDate: '1990-01-01',
      birthTime: '12:00',
      birthPlace: 'Barcelona, Spain',
      birthPlaceLat: 41.38,
      birthPlaceLng: 2.17,
    },
  }),
}))

vi.mock('../../../../../core/services/purchases', () => ({
  usePremium: () => ({ isPremium: mocks.isPremium }),
}))

vi.mock('../../../../language', () => ({
  useTranslate: () => (id: string) => id,
  useLanguage: () => ({ language: 'en' as const }),
}))

vi.mock('../../../you', () => ({
  hasNatalInputs: () => mocks.hasNatal,
}))

vi.mock('../../../hooks/use-weekly-horoscope', () => ({
  useWeeklyHoroscope: (enabled: boolean) => {
    mocks.horoscopeEnabled = enabled
    return {
      horoscope: enabled ? mocks.horoscope : null,
      status: enabled ? mocks.status : 'absent',
      retry: async () => {
        mocks.retried += 1
      },
    }
  },
}))

vi.mock('../../../lib/derive-reading-props', () => ({
  deriveReadingProps: () =>
    mocks.horoscope === null ? null : { title: mocks.horoscope.title },
}))

import { useTopSlot } from './use-top-slot'

beforeEach(() => {
  mocks.carried = true
  mocks.isPremium = false
  mocks.astrologyEnabled = true
  mocks.hasNatal = true
  mocks.status = 'absent'
  mocks.horoscope = null
  mocks.horoscopeEnabled = null
  mocks.retried = 0
})

const readyHoroscope = { title: 'The week asks for less' } as unknown as Models.InsightItem

const openPaywall = () => {}

const renderTopSlot = (onOpenPaywall?: () => void) => {
  const captured: { current: ReturnType<typeof useTopSlot> | null } = { current: null }
  const Probe = () => {
    captured.current = useTopSlot(onOpenPaywall)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  if (captured.current === null) throw new Error('useTopSlot did not resolve')
  return captured.current
}

describe('[useTopSlot] a platform that does not carry astrology', () => {
  it('Given a Tides+ layer-on user with a composed reading, should hold nothing and fetch no horoscope', () => {
    mocks.carried = false
    mocks.isPremium = true
    mocks.astrologyEnabled = true
    mocks.hasNatal = true
    mocks.status = 'ready'
    mocks.horoscope = readyHoroscope
    mocks.horoscopeEnabled = null

    const { slot } = renderTopSlot(openPaywall)
    mocks.carried = true

    expect(mocks.horoscopeEnabled).toBe(false)
    expect(slot.kind).not.toBe('reading')
  })

  it('Given a free layer-on user, should offer no invitation to a reading it cannot show', () => {
    mocks.carried = false
    mocks.isPremium = false
    mocks.astrologyEnabled = true
    mocks.status = 'absent'
    mocks.horoscope = null

    const { slot } = renderTopSlot(openPaywall)
    mocks.carried = true

    expect(slot.kind).toBe('none')
  })
})

describe('[useTopSlot] what the slot holds', () => {
  it('Given Tides+ and a composed reading, should hold the reading', () => {
    mocks.isPremium = true
    mocks.status = 'ready'
    mocks.horoscope = readyHoroscope

    expect(renderTopSlot(openPaywall).slot.kind).toBe('reading')
  })

  it('Given Tides+ and a week still gathering, should hold the slot until it lands', () => {
    mocks.isPremium = true
    mocks.status = 'pending'
    mocks.horoscope = null

    expect(renderTopSlot(openPaywall).slot.kind).toBe('pending')
  })

  it('Given a ready status but no row in hand, should hold nothing rather than an empty reading', () => {
    mocks.isPremium = true
    mocks.status = 'ready'
    mocks.horoscope = null

    expect(renderTopSlot(openPaywall).slot.kind).toBe('none')
  })

  it('Given the free tier with the layer on, should hold the invitation', () => {
    mocks.isPremium = false
    mocks.astrologyEnabled = true
    mocks.status = 'absent'
    mocks.horoscope = null

    expect(renderTopSlot(openPaywall).slot.kind).toBe('invitation')
  })

  it('Given the free tier with the layer off, should hold nothing', () => {
    mocks.isPremium = false
    mocks.astrologyEnabled = false

    expect(renderTopSlot(openPaywall).slot.kind).toBe('none')
  })

  it('Given nowhere to send an invitation, should hold nothing rather than a dead action', () => {
    mocks.isPremium = false
    mocks.astrologyEnabled = true

    expect(renderTopSlot(undefined).slot.kind).toBe('none')
  })
})

describe('[useTopSlot] what it asks the server for', () => {
  it('Given the free tier, should never enable the weekly horoscope fetch', () => {
    mocks.isPremium = false
    mocks.astrologyEnabled = true
    mocks.hasNatal = true
    renderTopSlot(openPaywall)

    expect(mocks.horoscopeEnabled).toBe(false)
  })

  it('Given Tides+ with the layer off, should never enable the fetch', () => {
    mocks.isPremium = true
    mocks.astrologyEnabled = false
    renderTopSlot(openPaywall)

    expect(mocks.horoscopeEnabled).toBe(false)
  })

  it('Given Tides+ with the layer on and birth data, should enable the fetch', () => {
    mocks.isPremium = true
    mocks.astrologyEnabled = true
    mocks.hasNatal = true
    renderTopSlot(openPaywall)

    expect(mocks.horoscopeEnabled).toBe(true)
  })

  it('Given no birth data, should never enable the fetch', () => {
    mocks.isPremium = true
    mocks.astrologyEnabled = true
    mocks.hasNatal = false
    renderTopSlot(openPaywall)

    expect(mocks.horoscopeEnabled).toBe(false)
  })
})

describe('[useTopSlot] the pull-to-refresh handle', () => {
  it('should hand back the horoscope retry so a refresh reaches the reading too', async () => {
    mocks.retried = 0
    await renderTopSlot(openPaywall).retryHoroscope()

    expect(mocks.retried).toBe(1)
  })
})
