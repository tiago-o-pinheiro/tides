import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  carried: true,
  resolve: vi.fn(() => ({
    labelKey: 'l',
    asideKey: 'a',
    subKey: 's',
    toggleDisabled: false,
  })),
}))

vi.mock('react-native', () => ({
  Pressable: 'Pressable',
  Text: 'Text',
  View: 'View',
}))
vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: () => mocks.carried,
}))
vi.mock('@tides/ui/theme', () => ({ useTheme: () => ({ scheme: 'dark' }) }))
vi.mock('../../../../notifications', () => ({ formatReminderHour: () => '20:00' }))
vi.mock('../../../../../common/widgets', () => ({ AmbientSwitch: 'AmbientSwitch' }))
vi.mock('../detail-shell', () => ({
  DetailShell: (props: { children?: ReactNode }) => createElement('Shell', null, props.children),
  DetailTitle: 'DetailTitle',
}))
vi.mock('./detail.styles', () => ({ detailStylesFor: () => ({}) }))
vi.mock('./trigger-detail.styles', () => ({ stylesFor: () => ({}) }))
vi.mock('./trigger-detail.lib', () => ({ resolveTriggerDetailCopy: mocks.resolve }))

import { TriggerDetail } from './trigger-detail'

const astrologyOnUser = {
  astrologyEnabled: true,
  birthDate: '1990-01-01',
  birthTime: '12:00',
  birthPlace: 'Barcelona, Spain',
  birthPlaceLat: 41.38,
  birthPlaceLng: 2.17,
}

const mount = () => {
  const ctx = {
    t: (key: string) => key,
    user: astrologyOnUser,
    notify: { prefs: { master: true, dailyReminder: false, dailyReminderHour: 20 } },
    toggles: { handleToggleChange: vi.fn() },
    rowSaveState: { isSaving: () => false, pulse: vi.fn() },
    onBack: vi.fn(),
  }
  act(() => {
    TestRenderer.create(
      createElement(TriggerDetail, { ctx: ctx as never, id: 'newInsight', onOpenHour: vi.fn() }),
    )
  })
}

describe('[TriggerDetail] astrology flag', () => {
  beforeEach(() => {
    mocks.resolve.mockClear()
    mocks.carried = true
  })

  it('Given a platform that carries astrology and an astrology-on user, should resolve copy with the layer on', () => {
    mount()
    expect(mocks.resolve).toHaveBeenCalledWith('newInsight', true, true)
  })

  it('Given a platform without astrology and an astrology-on user, should resolve copy with the layer off', () => {
    mocks.carried = false
    mount()
    expect(mocks.resolve).toHaveBeenCalledWith('newInsight', false, true)
  })
})
