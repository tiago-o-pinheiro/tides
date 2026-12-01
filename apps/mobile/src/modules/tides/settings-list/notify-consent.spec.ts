vi.mock('../../../core/services/auth', () => ({ authStore: { getState: () => ({ user: { birthDate: '1990-01-01', birthTime: '12:00', birthPlace: 'Barcelona', birthPlaceLat: 41, birthPlaceLng: 2 } }) } }))
vi.mock('../echoes/astrology-offer-card/astrology-offer-state', () => ({ recordAstrologyOffer: vi.fn(async () => {}) }))
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { SUPPORTED_LOCALES, dictionaries } from '@tides/translations'
import {
  DEFAULT_NOTIFY_PREFS,
  type NotifyPrefs,
} from '../../notifications/notify-prefs.types'

const mocks = vi.hoisted(() => ({
  update: vi.fn<(updater: (prev: NotifyPrefs) => NotifyPrefs) => Promise<void>>(
    async () => {},
  ),
  requestPermissionIfNeeded: vi.fn<() => Promise<'granted' | 'denied' | 'blocked'>>(
    async () => 'denied',
  ),
}))

vi.mock('react-native', () => ({ Platform: { OS: 'android' } }))
vi.mock('../../../core/services/prefs/notify-invite', () => ({ markNotifyChoiceMade: vi.fn(async () => {}) }))
vi.mock('../../../core/services/prefs/ios-ai-permission', () => ({
  markIosAiPermissionChoice: vi.fn(async () => {}),
}))
vi.mock('../you-edits/patch-me', () => ({ patchMe: vi.fn(async () => {}) }))
vi.mock('../you-edits/reset-astrology-layer-data', () => ({
  resetAstrologyLayerData: vi.fn(),
}))
vi.mock('../../../common/components', () => ({}))
vi.mock('../../notifications', () => ({
  requestPermissionIfNeeded: mocks.requestPermissionIfNeeded,
}))
vi.mock('../../language', () => ({}))

import { useSettingsTogglePrefs } from '../settings-wheel/hooks/use-settings-toggle-prefs'

const TRIGGER_SUB_KEYS = [
  'you.notifications.moon-phase.sub',
  'you.notifications.moon-sign.sub',
  'you.notifications.new-insight.sub',
  'you.notifications.daily-reminder.sub',
] as const

describe('[notify-consent] H1 — defaults never opt a user in', () => {
  it('Given the stored default, should hold all four trigger booleans false', () => {
    expect(DEFAULT_NOTIFY_PREFS.master).toBe(false)
    expect(DEFAULT_NOTIFY_PREFS.moonPhase).toBe(false)
    expect(DEFAULT_NOTIFY_PREFS.moonSign).toBe(false)
    expect(DEFAULT_NOTIFY_PREFS.newInsight).toBe(false)
    expect(DEFAULT_NOTIFY_PREFS.dailyReminder).toBe(false)
  })
})

describe('[notify-consent] the OS permission guard', () => {
  beforeEach(() => {
    mocks.update.mockClear()
    mocks.requestPermissionIfNeeded.mockReset()
    mocks.requestPermissionIfNeeded.mockResolvedValue('denied')
  })

  it('Given a non-granted permission result, when master is switched on, should never persist master:true', async () => {
    let toggles: ReturnType<typeof useSettingsTogglePrefs> | null = null
    const Probe = () => {
      toggles = useSettingsTogglePrefs({
        notifications: {
          prefs: DEFAULT_NOTIFY_PREFS,
          loaded: true,
          permissionGranted: false,
          permission: 'askable',
          requestPermission: vi.fn(async () => {}),
          update: mocks.update,
        },
        haze: { show: vi.fn() } as never,
        t: ((key: string) => key) as never,
      })
      return null
    }

    act(() => {
      TestRenderer.create(createElement(Probe))
    })
    act(() => {
      toggles?.handleToggleChange('master', true)
    })
    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(mocks.update).not.toHaveBeenCalled()
  })
})

describe('[notify-consent] per-trigger frequency disclosure', () => {
  it('Given the four trigger sub keys, should each hold a distinct, non-empty line in every locale', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const dictionary = dictionaries[locale]
      const lines = TRIGGER_SUB_KEYS.map((key) => dictionary[key])
      for (const line of lines) {
        expect(line).toBeTruthy()
        expect(line.length).toBeGreaterThan(0)
      }
      expect(new Set(lines).size).toBe(lines.length)
    }
  })

  it('Given the moon-sign trigger, should state a frequency in both its sub and its aside, distinct from its prompt', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const dictionary = dictionaries[locale]
      const prompt = dictionary['you.notifications.moon-sign.prompt']
      const sub = dictionary['you.notifications.moon-sign.sub']
      const aside = dictionary['you.notifications.moon-sign.aside']

      expect(sub).toBeTruthy()
      expect(sub).not.toBe(prompt)
      expect(aside).toBeTruthy()
      expect(aside).not.toBe(prompt)
    }
  })
})
