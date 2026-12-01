import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { navBottomPad, navHeight, navVeilHeight } from '@tides/styleguide'
import { TabBar, type TabKey } from './tab-bar'

const mocks = vi.hoisted(() => ({
  useHazeClearance: vi.fn<(clearance: number | null) => void>(),
  impactAsync: vi.fn(() => Promise.resolve()),
  baseProps: { current: null as Record<string, unknown> | null },
  insets: { top: 59, bottom: 34, left: 0, right: 0 },
}))

vi.mock('react-native', () => ({
  Platform: { OS: 'ios' },
  useWindowDimensions: () => ({ fontScale: 1 }),
}))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => mocks.insets }))
vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))
vi.mock('@tides/ui', () => ({
  TabBar: (props: Record<string, unknown>) => {
    mocks.baseProps.current = props
    return null
  },
}))
vi.mock('../../../modules/language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../haze-host', () => ({ useHazeClearance: mocks.useHazeClearance }))

const LABELS = { today: 'Hoy', journey: 'Diario', notice: 'Ecos' } as const

const renderTabBar = (covered: boolean, onChange: (key: TabKey) => void = () => {}) => {
  act(() => {
    TestRenderer.create(
      createElement(TabBar, { value: 'today', onChange, labels: LABELS, covered }),
    )
  })
}

describe('[TabBar] the haze floor', () => {
  beforeEach(() => {
    mocks.useHazeClearance.mockClear()
  })

  it('Given the tab row is in view, should name its own height as the lowest chrome', () => {
    renderTabBar(false)

    expect(mocks.useHazeClearance).toHaveBeenLastCalledWith(navHeight(34))
  })

  it('Given a sheet covers the tab row, should name no chrome so the covering surface decides', () => {
    renderTabBar(true)

    expect(mocks.useHazeClearance).toHaveBeenLastCalledWith(null)
  })
})

describe('[TabBar] the wrapper', () => {
  beforeEach(() => {
    mocks.impactAsync.mockClear()
  })

  it('Given the insets, should hand the presentational bar its pad, veil and three labelled items', () => {
    renderTabBar(false)

    expect(mocks.baseProps.current).toMatchObject({
      bottomPad: navBottomPad(34),
      veilHeight: navVeilHeight(34),
      value: 'today',
      accessibilityLabel: 'nav.a11y',
      items: [
        { key: 'today', label: 'Hoy' },
        { key: 'journey', label: 'Diario' },
        { key: 'notice', label: 'Ecos' },
      ],
    })
  })

  it('Given a press on another tab, should pair one Light haptic with the change', () => {
    const onChange = vi.fn()
    renderTabBar(false, onChange)

    act(() => (mocks.baseProps.current!.onChange as (key: string) => void)('notice'))

    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
    expect(onChange).toHaveBeenCalledWith('notice')
  })

  it('Given a re-press of the active tab, should still report it but stay silent', () => {
    const onChange = vi.fn()
    renderTabBar(false, onChange)

    act(() => (mocks.baseProps.current!.onChange as (key: string) => void)('today'))

    expect(mocks.impactAsync).not.toHaveBeenCalled()
    expect(onChange).toHaveBeenCalledWith('today')
  })
})
