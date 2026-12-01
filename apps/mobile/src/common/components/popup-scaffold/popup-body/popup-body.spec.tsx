import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type SharedValue } from 'react-native-reanimated'
import { PopupBody } from './popup-body'

const mocks = vi.hoisted(() => ({
  reactions: new Set<{ current: { prepare: () => unknown; react: (value: unknown) => void } }>(),
  impactAsync: vi.fn(() => Promise.resolve()),
}))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    Modal: mockPrimitive('Modal'),
    StyleSheet: {
      create: (styles: unknown) => styles,
      absoluteFill: {},
      absoluteFillObject: {},
    },
    Platform: { OS: 'ios', Version: 18 },
    useWindowDimensions: () => ({
      width: 390,
      height: 844,
      scale: 3,
      fontScale: 1,
    }),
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
      bezier: () => (t: number) => t,
      inOut: (fn: unknown) => fn,
      sin: (t: number) => t,
    },
    Extrapolation: { CLAMP: 'clamp' },
    runOnJS: (fn: (...args: never[]) => unknown) => (...args: never[]) => fn(...args),
    interpolate: () => 0,
    useSharedValue: (initial: unknown) => useRef({ value: initial }).current,
    useDerivedValue: (fn: () => unknown) => ({ value: fn() }),
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useAnimatedScrollHandler: (handler: (event: unknown) => void) => handler,
    useAnimatedReaction: (prepare: () => unknown, react: (value: unknown) => void) => {
      const holder = useRef({ prepare, react })
      holder.current = { prepare, react }
      mocks.reactions.add(holder)
    },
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
    Gesture: {
      Pan: () => chainable(),
      Native: () => ({}),
      Simultaneous: (...gestures: unknown[]) => gestures,
    },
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

vi.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: Record<string, unknown>) =>
    createElement('LinearGradient', props),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../../hooks/use-reduce-motion', () => ({
  useReduceMotion: () => false,
}))

vi.mock('../../../../modules/language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('@tides/ui', () => ({
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

const LINE_HEIGHT = 30

const flushReactions = (): void => {
  act(() => {
    mocks.reactions.forEach((holder) => holder.current.react(holder.current.prepare()))
  })
}

const hostName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

const renderBody = (withAfterBody = true): TestRenderer.ReactTestRenderer => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(PopupBody, {
        crown: null,
        identity: null,
        identityGap: 0,
        title: 'A title',
        body: 'The tide came in slowly.',
        ...(withAfterBody ? { afterBody: createElement('ShareRow') } : {}),
        a11yLabel: 'label',
        closeA11yLabel: 'close',
        onClose: () => {},
        atTop: { value: true } as unknown as SharedValue<boolean>,
        readingScrollGesture: {} as never,
        titleGap: 0,
        titleBind: 0,
        readingMin: 0,
        readingFlex: 'grow',
        closeMarginTop: 0,
        closeMarginBottom: 0,
      }),
    )
  })
  return renderer!
}

const measure = (
  renderer: TestRenderer.ReactTestRenderer,
  viewport: number,
  lineCount: number,
): void => {
  const scroll = renderer.root.find((node) => hostName(node) === 'AnimatedScrollView')
  const lines = Array.from({ length: lineCount }, (_, index) => ({
    text: `line ${index} `,
    x: 0,
    y: index * LINE_HEIGHT,
    width: 280,
    height: LINE_HEIGHT,
  }))
  act(() => {
    scroll.props.onLayout({ nativeEvent: { layout: { height: viewport, y: 0 } } })
    scroll.props.onContentSizeChange(320, lineCount * LINE_HEIGHT)
    renderer.root
      .find((node) => hostName(node) === 'Text' && node.props.onTextLayout !== undefined)
      .props.onTextLayout({ nativeEvent: { lines } })
  })
  flushReactions()
}

const slotOf = (
  renderer: TestRenderer.ReactTestRenderer,
): TestRenderer.ReactTestInstance => {
  let node = renderer.root.find((candidate) => hostName(candidate) === 'ShareRow').parent!
  while (hostName(node) === '') node = node.parent!
  return node
}

const scrollTo = (renderer: TestRenderer.ReactTestRenderer, offsetY: number): void => {
  const scroll = renderer.root.find((node) => hostName(node) === 'AnimatedScrollView')
  act(() => {
    scroll.props.onScroll({ contentOffset: { y: offsetY } })
  })
  flushReactions()
}

const opacityOf = (slot: TestRenderer.ReactTestInstance): number => {
  const style = ([] as Record<string, unknown>[]).concat(slot.props.style).reduce(
    (merged, entry) => ({ ...merged, ...entry }),
    {},
  )
  return style.opacity as number
}

describe('[PopupBody] afterBody', () => {
  beforeEach(() => {
    mocks.reactions.clear()
  })

  it('Given prose that fits, should show the slot at once and keep the scroll disabled', () => {
    const renderer = renderBody()
    measure(renderer, LINE_HEIGHT * 8, 2)

    const slot = slotOf(renderer)
    expect(opacityOf(slot)).toBe(1)
    expect(slot.props.pointerEvents).toBe('auto')
    expect(
      renderer.root.find((node) => hostName(node) === 'AnimatedScrollView').props.scrollEnabled,
    ).toBe(false)
  })

  it('Given long prose, should keep the slot hidden and inert until the end is within one line, then latch', () => {
    const renderer = renderBody()
    measure(renderer, LINE_HEIGHT * 2, 6)

    expect(opacityOf(slotOf(renderer))).toBe(0)
    expect(slotOf(renderer).props.pointerEvents).toBe('none')
    expect(slotOf(renderer).props.accessibilityElementsHidden).toBe(true)
    expect(slotOf(renderer).props.importantForAccessibility).toBe('no-hide-descendants')

    scrollTo(renderer, LINE_HEIGHT * 4 - LINE_HEIGHT - 1)
    expect(opacityOf(slotOf(renderer))).toBe(0)

    scrollTo(renderer, LINE_HEIGHT * 4 - LINE_HEIGHT)
    expect(opacityOf(slotOf(renderer))).toBe(1)
    expect(slotOf(renderer).props.pointerEvents).toBe('auto')

    scrollTo(renderer, 0)
    expect(opacityOf(slotOf(renderer))).toBe(1)
  })

  it('Given the slot becomes visible, should keep the same share node mounted', () => {
    const renderer = renderBody()
    measure(renderer, LINE_HEIGHT * 2, 6)
    const before = renderer.root.find((node) => hostName(node) === 'ShareRow')

    scrollTo(renderer, LINE_HEIGHT * 4)

    expect(renderer.root.findAll((node) => hostName(node) === 'ShareRow')).toHaveLength(1)
    expect(renderer.root.find((node) => hostName(node) === 'ShareRow')).toBe(before)
  })

  it('Given the slot in a scrollable reading, should keep afterBody out of the scroll and out of the falloff', () => {
    const renderer = renderBody()
    measure(renderer, LINE_HEIGHT * 2, 6)

    const scroll = renderer.root.find((node) => hostName(node) === 'AnimatedScrollView')
    expect(scroll.findAll((node) => hostName(node) === 'ShareRow')).toHaveLength(0)
  })

  it('Given no afterBody, should render no reserved band', () => {
    const renderer = renderBody(false)
    measure(renderer, LINE_HEIGHT * 8, 2)

    expect(renderer.root.findAll((node) => hostName(node) === 'ShareRow')).toHaveLength(0)
    expect(
      renderer.root.findAll(
        (node) => hostName(node) === 'AnimatedView' && node.props.pointerEvents !== undefined,
      ),
    ).toHaveLength(0)
  })
})
