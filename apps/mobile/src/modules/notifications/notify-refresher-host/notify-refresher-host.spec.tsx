import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { NotifyRefresherHost } from './notify-refresher-host'

const mocks = vi.hoisted(() => ({
  carried: true,
  useNotifyPrefsContext: vi.fn(),
  useMoonNotificationRefresher: vi.fn(),
  useAuth: vi.fn(() => ({
    user: {
      astrologyEnabled: true,
      birthDate: '1990-01-01',
      birthTime: '12:00',
      birthPlace: 'Barcelona, Spain',
      birthPlaceLat: 41.38,
      birthPlaceLng: 2.17,
    },
  })),
}))

vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: () => mocks.carried,
}))

vi.mock('../notify-prefs-provider', () => ({
  useNotifyPrefsContext: mocks.useNotifyPrefsContext,
}))

vi.mock('../use-moon-notification-refresher', () => ({
  useMoonNotificationRefresher: mocks.useMoonNotificationRefresher,
}))

vi.mock('../../../core/services/auth', () => ({
  useAuth: mocks.useAuth,
}))

describe('[NotifyRefresherHost]', () => {
  beforeEach(() => {
    mocks.carried = true
  })

  it('Given the shared prefs context, should forward exactly the refresher-relevant fields with no permission-request wiring', () => {
    const prefs = { master: true }
    mocks.useNotifyPrefsContext.mockReturnValue({
      prefs,
      loaded: true,
      permissionGranted: true,
      permission: 'granted',
      requestPermission: vi.fn(),
      update: vi.fn(),
    })
    const t = (key: string) => key

    act(() => {
      TestRenderer.create(createElement(NotifyRefresherHost, { t }))
    })

    expect(mocks.useMoonNotificationRefresher).toHaveBeenCalledWith({
      prefs,
      loaded: true,
      permissionGranted: true,
      t,
      astrologyEnabled: true,
    })
  })

  it('Given the user has the astrology layer off, should forward astrologyEnabled: false to the refresher', () => {
    const prefs = { master: true, moonSign: true }
    mocks.useNotifyPrefsContext.mockReturnValue({
      prefs,
      loaded: true,
      permissionGranted: true,
      permission: 'granted',
      requestPermission: vi.fn(),
      update: vi.fn(),
    })
    mocks.useAuth.mockReturnValueOnce({
      user: {
        astrologyEnabled: false,
        birthDate: '1990-01-01',
        birthTime: '12:00',
        birthPlace: 'Barcelona, Spain',
        birthPlaceLat: 41.38,
        birthPlaceLng: 2.17,
      },
    })
    const t = (key: string) => key

    act(() => {
      TestRenderer.create(createElement(NotifyRefresherHost, { t }))
    })

    expect(mocks.useMoonNotificationRefresher).toHaveBeenCalledWith({
      prefs,
      loaded: true,
      permissionGranted: true,
      t,
      astrologyEnabled: false,
    })
  })

  it('Given an astrology-on user on a platform that does not carry astrology, should forward astrologyEnabled: false to the refresher', () => {
    mocks.carried = false
    const prefs = { master: true, moonSign: true }
    mocks.useNotifyPrefsContext.mockReturnValue({
      prefs,
      loaded: true,
      permissionGranted: true,
      permission: 'granted',
      requestPermission: vi.fn(),
      update: vi.fn(),
    })
    const t = (key: string) => key

    act(() => {
      TestRenderer.create(createElement(NotifyRefresherHost, { t }))
    })

    expect(mocks.useMoonNotificationRefresher).toHaveBeenLastCalledWith({
      prefs,
      loaded: true,
      permissionGranted: true,
      t,
      astrologyEnabled: false,
    })
  })

  it('Given it renders, should mount as an invisible leaf with no output', () => {
    mocks.useNotifyPrefsContext.mockReturnValue({
      prefs: {},
      loaded: false,
      permissionGranted: false,
      permission: 'unknown',
      requestPermission: vi.fn(),
      update: vi.fn(),
    })
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(NotifyRefresherHost, { t: (key: string) => key }),
      )
    })

    expect(renderer!.toJSON()).toBeNull()
  })
})
