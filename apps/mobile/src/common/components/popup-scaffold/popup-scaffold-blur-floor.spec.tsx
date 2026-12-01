import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { PopupScaffold } from './popup-scaffold'
import { stylesFor } from './styles'

const styles = stylesFor('dark')

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    Modal: mockPrimitive('Modal'),
    StyleSheet: {
      create: (value: unknown) => value,
      absoluteFill: {},
      absoluteFillObject: {},
      hairlineWidth: 0.5,
    },
    Platform: { OS: 'android', Version: 30 },
    useWindowDimensions: () => ({ width: 390, height: 844, scale: 3, fontScale: 1 }),
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  const entering: Record<string, unknown> = {}
  entering.duration = () => entering
  entering.easing = () => entering
  entering.delay = () => entering
  entering.withInitialValues = () => entering

  return {
    default: {
      View: mockPrimitive('AnimatedView'),
      Text: mockPrimitive('AnimatedText'),
      ScrollView: mockPrimitive('AnimatedScrollView'),
      createAnimatedComponent: (Component: unknown) => Component,
    },
    FadeIn: entering,
    FadeInDown: entering,
    Easing: {
      bezier: () => (progress: number) => progress,
      inOut: (fn: unknown) => fn,
      sin: (progress: number) => progress,
    },
    Extrapolation: { CLAMP: 'clamp' },
    runOnJS: (fn: (...args: never[]) => unknown) => (...args: never[]) => fn(...args),
    interpolate: () => 0,
    useSharedValue: (initial: unknown) => ({ value: initial }),
    useDerivedValue: (fn: () => unknown) => ({ value: fn() }),
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useAnimatedScrollHandler: () => () => {},
    useAnimatedReaction: () => {},
    useReducedMotion: () => false,
    withDelay: (_delay: unknown, value: unknown) => value,
    withTiming: (toValue: unknown) => toValue,
  }
})

vi.mock('react-native-gesture-handler', () => {
  const chainable = (): Record<string, unknown> => {
    const gesture: Record<string, unknown> = {}
    gesture.activeOffsetY = () => gesture
    gesture.onBegin = () => gesture
    gesture.onUpdate = () => gesture
    gesture.onEnd = () => gesture
    gesture.simultaneousWithExternalGesture = () => gesture
    return gesture
  }
  return {
    Gesture: { Pan: () => chainable(), Native: () => ({}) },
    GestureDetector: (props: { children: unknown }) => props.children,
    GestureHandlerRootView: (props: Record<string, unknown>) =>
      createElement(
        'GestureHandlerRootView',
        props,
        (props as { children?: unknown }).children as never,
      ),
  }
})

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 40, bottom: 20, left: 0, right: 0 }),
}))

vi.mock('expo-blur', () => ({
  BlurView: (props: Record<string, unknown>) => createElement('BlurView', props),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))

vi.mock('../../../modules/language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('../mood-orb', () => ({
  MoodOrb: (props: Record<string, unknown>) => createElement('MoodOrb', props),
  GLOW_SIZE_MUL: 2,
}))

vi.mock('./star-field', () => ({ StarField: () => null }))

vi.mock('@tides/ui', () => ({
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

const hostName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

describe('[PopupScaffold] below the Android blur floor', () => {
  it('Given an Android version under 31, should mount a flat scrim rather than a RenderScript blur', () => {
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(PopupScaffold, {
          visible: true,
          onClose: () => {},
          moodIdx: 2,
          identity: createElement('Identity'),
          identityEstimate: 120,
          title: 'A Monday back at work',
          body: 'The tide came in slowly, and you noticed.',
          a11yLabel: 'a-tuesday-in-june',
          closeA11yLabel: 'close-the-popup',
        }),
      )
    })

    expect(
      renderer!.root.findAll((node) => hostName(node) === 'BlurView'),
    ).toHaveLength(0)
    expect(
      renderer!.root.findAll(
        (node) =>
          hostName(node) === 'View' &&
          Array.isArray(node.props.style) &&
          node.props.style[1] === styles.blurFallback,
      ),
    ).toHaveLength(1)
  })
})
