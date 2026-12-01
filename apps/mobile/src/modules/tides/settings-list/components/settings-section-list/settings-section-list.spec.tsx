import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { isPlatformFeatureAvailable } from '@tides/models'

const mocks = vi.hoisted(() => ({ carried: true }))

vi.mock('react-native', () => ({
  Text: 'Text',
  View: 'View',
  StyleSheet: { create: (s: unknown) => s, hairlineWidth: 1 },
}))
vi.mock('react-native-reanimated', () => ({
  default: { View: 'AnimatedView' },
  LinearTransition: { duration: () => ({}) },
  Easing: { bezier: () => (t: number) => t },
}))
vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: () => mocks.carried,
}))
vi.mock('@tides/ui', () => ({
  useControlScale: () => 1,
  PlateGroup: (props: Record<string, unknown>) => createElement('PlateGroup', props, props.children as never),
  SectionHeader: (props: { title: string }) => createElement('Header', { label: props.title }),
}))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ colors: {}, scheme: 'dark' }),
}))
vi.mock('../../../../../core/services/auth/auth-store', () => ({
  useAuth: () => ({ user: { astrologyEnabled: true } }),
}))
vi.mock('../../../../../core/services/purchases/use-premium', () => ({
  usePremium: () => ({ paywallEnabled: true }),
}))
vi.mock('../../../../../common/components', () => ({ useHaze: () => ({}) }))
vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => true,
}))
vi.mock('../../../../language', () => ({
  useLanguage: () => ({ language: 'en' }),
  useTranslate: () => (key: string) => key,
}))
vi.mock('../../../../notifications', () => ({ useNotifyPrefsContext: () => ({}) }))
vi.mock('../../../settings-wheel/hooks/use-settings-toggle-prefs', () => ({
  useSettingsTogglePrefs: () => ({}),
}))
vi.mock('../settings-section-header', () => ({
  SettingsSectionHeader: (props: { children: string }) =>
    createElement('Header', { label: props.children }),
}))
vi.mock('./styles', () => ({
  stylesFor: () => ({ section: {}, spacer: {}, rowStack: {}, hint: {}, version: {} }),
}))
vi.mock('./render-settings-row', () => ({
  renderSettingsRow: (row: { id: string }) => createElement('Row', { key: row.id, id: row.id }),
}))

import { SettingsSectionList } from './settings-section-list'

const mount = () => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(SettingsSectionList, {
        rowSaveState: {} as never,
        onOpenDetail: vi.fn(),
      }),
    )
  })
  return {
    rowIds: renderer.root.findAllByType('Row' as never).map((n) => n.props.id),
    headers: renderer.root.findAllByType('Header' as never).map((n) => n.props.label),
  }
}

describe('[SettingsSectionList] astrology gating', () => {
  beforeEach(() => {
    mocks.carried = true
  })

  it('Given Android and an astrology-on account, should list the astrology and moon-sign rows', () => {
    mocks.carried = isPlatformFeatureAvailable('astrology', 'android')
    const { rowIds, headers } = mount()
    expect(rowIds).toContain('astrology')
    expect(rowIds).toContain('moon-sign')
    expect(headers).toContain('you.birth.header')
  })

  it('Given iOS and an astrology-on account, should list no birth section, astrology row or moon-sign row', () => {
    mocks.carried = isPlatformFeatureAvailable('astrology', 'ios')
    const { rowIds, headers } = mount()
    expect(rowIds).not.toContain('astrology')
    expect(rowIds).not.toContain('moon-sign')
    expect(rowIds).toContain('moon-phase')
    expect(headers).not.toContain('you.birth.header')
  })
})
