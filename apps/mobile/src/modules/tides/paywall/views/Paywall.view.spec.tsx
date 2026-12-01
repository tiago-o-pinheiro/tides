import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ carried: true, astrologyEnabled: false, birthTime: '04:15' as string | null }))
const primitive = vi.hoisted(() => (name: string) => (props: Record<string, unknown>) =>
  createElement(name, props, (props as { children?: ReactNode }).children))

vi.mock('react-native', () => ({
  View: primitive('View'), Text: primitive('Text'), ScrollView: primitive('ScrollView'),
}))
vi.mock('react-native-reanimated', () => {
  const entering = { duration: () => entering, easing: () => entering,
    delay: () => entering, withInitialValues: () => entering }
  return { default: { View: primitive('AnimatedView'), Text: primitive('AnimatedText') },
    FadeIn: entering, FadeOut: entering }
})
vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0 }),
}))
vi.mock('@tides/styleguide', async () => ({
  ...(await vi.importActual<typeof import('@tides/styleguide/src/palette')>('@tides/styleguide/src/palette')),
  colors: { text: { tertiary: '#888' } }, typography: { onbGhost: {}, label: {} },
  spacing: { 2: 8, 4: 16, 6: 24, 13: 56 },
  delay: { beat: 80, step: 100, block: 200 },
  duration: { normal: 100, breeze: 300, gentle: 220 },
  easing: { silk: () => 0, gentle: () => 0 },
  revealTranslateY: 12, stagger: { list: 50 },
}))
vi.mock('../../../../common/components', () => ({
  AtmosphereBackground: primitive('AtmosphereBackground'),}))
vi.mock('../../../../common/hooks/use-open-document', () => ({
  useOpenDocument: () => ({ openDocument: () => {} }),
}))
vi.mock('../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => true }))
vi.mock('../../../../core/services/auth', () => ({
  useAuth: () => ({ user: {
    astrologyEnabled: mocks.astrologyEnabled,
    birthDate: '1989-07-03', birthTime: mocks.birthTime,
    birthPlace: 'Braga, Portugal', birthPlaceLat: 41.55, birthPlaceLng: -8.42,
  } }),
}))
vi.mock('../../../language', () => ({
  useLanguage: () => ({ language: 'en' }), useTranslate: () => (key: string) => key,
}))
vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: () => mocks.carried,
}))
vi.mock('@tides/ui', () => ({  Button: primitive('Button'),
 IconButton: primitive('IconButton') }))
vi.mock('../components/package-line', () => ({ PackageLine: primitive('PackageLine') }))
vi.mock('../components/text-link', () => ({ TextLink: primitive('TextLink') }))
vi.mock('../hooks/use-paywall', () => ({
  usePaywall: () => ({
    plan: 'monthly', status: 'ready', select: () => {}, commit: async () => {},
    restorePurchases: async () => {}, restoring: false, restoreMessage: null,
    retryPlans: () => {}, showTrial: false,
    lines: [{ plan: 'monthly', name: 'Monthly', price: '$1' }],
    selectedPackage: {}, disclosureLine: null,
  }),
}))
vi.mock('./Paywall.view.styles', () => ({ stylesFor: () => ({}) }))

import { PaywallView } from './Paywall.view'

describe('[PaywallView] promise layer', () => {
  beforeEach(() => { mocks.carried = true; mocks.astrologyEnabled = false; mocks.birthTime = '04:15' })

  it.each([
    [false, 'paywall.promise.layerOff', 'paywall.stanza.layerOff.1'],
    [true, 'paywall.promise', 'paywall.stanza.1'],
  ])('with astrology %s, uses %s in text and package accessibility', (enabled, promise, stanza) => {
    mocks.astrologyEnabled = enabled
    let tree!: TestRenderer.ReactTestRenderer
    act(() => { tree = TestRenderer.create(createElement(PaywallView, { onClose: () => {} })) })

    const promiseText = tree.root.findAllByType('AnimatedText' as never)
      .find((node) => node.props.children === promise)
    expect(promiseText).toBeDefined()
    const packages = tree.root.findByProps({ accessibilityRole: 'radiogroup' })
    expect(packages.props.accessibilityLabel).toBe(promise)
    expect(JSON.stringify(tree.toJSON())).toContain(stanza)
  })

  it('speaks the layer-off promise to a layer-on user where the platform does not carry astrology', () => {
    mocks.carried = false
    mocks.astrologyEnabled = true
    let tree!: TestRenderer.ReactTestRenderer
    act(() => { tree = TestRenderer.create(createElement(PaywallView, { onClose: () => {} })) })

    expect(tree.root.findByProps({ accessibilityRole: 'radiogroup' }).props.accessibilityLabel)
      .toBe('paywall.promise.layerOff')
  })

  it('fails closed when the preference is on but birth data is incomplete', () => {
    mocks.astrologyEnabled = true
    mocks.birthTime = null
    let tree!: TestRenderer.ReactTestRenderer
    act(() => { tree = TestRenderer.create(createElement(PaywallView, { onClose: () => {} })) })

    expect(tree.root.findByProps({ accessibilityRole: 'radiogroup' }).props.accessibilityLabel)
      .toBe('paywall.promise.layerOff')
  })
})
