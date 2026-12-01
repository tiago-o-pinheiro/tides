import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { HoroscopeShareTrigger } from './horoscope-share-trigger'

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    StyleSheet: { create: (styleMap: unknown) => styleMap, absoluteFillObject: {} },
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  const builder = () => {
    const chain: Record<string, unknown> = {}
    chain.duration = () => chain
    chain.easing = () => chain
    chain.delay = () => chain
    chain.withInitialValues = () => chain
    return chain
  }
  return {
    default: { View: mockPrimitive('AnimatedView') },
    Easing: { bezier: () => (t: number) => t },
    FadeIn: builder(),
    FadeInDown: builder(),
    FadeOut: builder(),
    interpolateColor: () => 'rgba(0,0,0,0)',
    useAnimatedStyle: (factory: () => unknown) => factory(),
    useSharedValue: (value: unknown) => ({ value }),
    withTiming: (value: unknown) => value,
  }
})

vi.mock('react-native-svg', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: mockPrimitive('Svg'),
    Svg: mockPrimitive('Svg'),
    Path: mockPrimitive('Path'),
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: async () => {},
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../../language', () => ({
  useTranslate: () => (key: string) => key,
}))

vi.mock('../../../../common/hooks/useAppFonts', () => ({
  useAppFonts: () => ({ ready: true }),
}))

vi.mock('./horoscope-share-canvas', () => ({
  HoroscopeShareCanvas: () => null,
}))

vi.mock('./hooks/use-share-capture', () => ({
  useShareCapture: () => ({
    canvasRef: { current: null },
    settled: true,
    handleSettleChange: () => {},
    handleShare: async () => {},
  }),
}))

const SHARE_KEY = 'notice.horoscope.share'
const A11Y_KEY = 'notice.horoscope.share.a11y'
const DISCLOSURE_KEY = 'notice.horoscope.share.disclosure'
const PREPARING_KEY = 'notice.horoscope.share.preparing'
const FAILED_KEY = 'notice.horoscope.share.failed'

const PHASES = ['idle', 'preparing', 'failed'] as const

const baseProps = {
  title: 'The week softens',
  firstParagraph: 'A quiet current moves under the surface of things.',
  weekRange: 'Aug 4 – 10',


  artKey: 'cielo-semana-2' as const,
  setPhase: () => {},
  reduceMotion: false,
}

const hostName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

const renderTrigger = (
  phase: (typeof PHASES)[number] = 'idle',
): TestRenderer.ReactTestRenderer => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(HoroscopeShareTrigger, { ...baseProps, phase }),
    )
  })
  return renderer!
}

const pillOf = (renderer: TestRenderer.ReactTestRenderer): TestRenderer.ReactTestInstance =>
  renderer.root.find(
    (node) => hostName(node) === 'Pressable' && node.props.accessibilityRole === 'button',
  )

const textsOf = (renderer: TestRenderer.ReactTestRenderer): unknown[] =>
  renderer.root
    .findAll((node) => hostName(node) === 'Text')
    .map((node) => node.props.children)

describe('[HoroscopeShareTrigger pre-share disclosure] revision 2026-08-10 §4', () => {
  it('Given the share affordance renders, should carry no visible caption of the disclosure — the statement is gone from the screen', () => {
    const renderer = renderTrigger()

    expect(textsOf(renderer)).not.toContain(DISCLOSURE_KEY)
  })

  it("Given the share affordance renders, the pill's accessibilityHint should still carry the disclosure — the statement survives as a trace for assistive tech", () => {
    const hint = pillOf(renderTrigger()).props.accessibilityHint

    expect(hint).toContain(DISCLOSURE_KEY)
    expect(hint).toBe(`${A11Y_KEY} ${DISCLOSURE_KEY}`)
  })

  it.each(PHASES)(
    'Given the share phase is "%s", the accessible name should be exactly the share verb — never a state, never the disclosure',
    (phase) => {
      const pill = pillOf(renderTrigger(phase))

      expect(pill.props.accessibilityLabel).toBe(SHARE_KEY)
      expect(pill.props.accessibilityLabel).not.toContain(DISCLOSURE_KEY)
      expect(pill.props.accessibilityLabel).not.toContain(PREPARING_KEY)
      expect(pill.props.accessibilityLabel).not.toContain(FAILED_KEY)
    },
  )

  it.each(PHASES)(
    'Given the share phase is "%s", the accessibilityHint should be identical — the hint does not drift with state',
    (phase) => {
      expect(pillOf(renderTrigger(phase)).props.accessibilityHint).toBe(
        `${A11Y_KEY} ${DISCLOSURE_KEY}`,
      )
    },
  )

  it.each(PHASES)(
    'Given the share phase is "%s", the visible pill label should still be the share verb — the pill never changes width',
    (phase) => {
      expect(textsOf(renderTrigger(phase))).toContain(SHARE_KEY)
    },
  )

  it.each([
    ['idle', { disabled: false }],
    ['preparing', { disabled: true, busy: true }],
    ['failed', { disabled: false }],
  ] as const)(
    'Given the share phase is "%s", the phase should be announced through accessibilityState rather than through the name',
    (phase, expected) => {
      expect(pillOf(renderTrigger(phase)).props.accessibilityState).toEqual(expected)
    },
  )

  it('Given the pill renders, should be reachable by a screen reader — no accessibilityElementsHidden anywhere in its ancestor chain', () => {
    let current: TestRenderer.ReactTestInstance | null = pillOf(renderTrigger())

    while (current) {
      expect(current.props.accessibilityElementsHidden).not.toBe(true)
      expect(current.props.importantForAccessibility).not.toBe('no-hide-descendants')
      current = current.parent
    }
  })
})

describe('[HoroscopeShareTrigger without art]', () => {
  it('Given no art key, should still offer the share pill', () => {
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(HoroscopeShareTrigger, { ...baseProps, artKey: null, phase: 'idle' }),
      )
    })

    expect(pillOf(renderer!)).toBeDefined()
  })
})
