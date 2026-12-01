import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  dragArgs: { current: null as { onDismiss: () => void } | null },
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
    Platform: { OS: 'android', Version: 33 },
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
    Easing: { bezier: () => (t: number) => t, inOut: (fn: unknown) => fn },
    runOnJS: (fn: (...args: never[]) => unknown) => (...args: never[]) => fn(...args),
    interpolate: () => 0,
    useSharedValue: (initial: unknown) => ({ value: initial }),
    useDerivedValue: (fn: () => unknown) => ({ value: fn() }),
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useAnimatedScrollHandler: () => () => {},
    useAnimatedReaction: () => {},
    useReducedMotion: () => false,
    withTiming: (toValue: unknown) => toValue,
  }
})

vi.mock('react-native-gesture-handler', () => ({
  Gesture: { Native: () => ({}) },
  GestureDetector: (props: { children: unknown }) => props.children,
  GestureHandlerRootView: (props: Record<string, unknown>) =>
    createElement(
      'GestureHandlerRootView',
      props,
      (props as { children?: unknown }).children as never,
    ),
}))

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}))

vi.mock('expo-blur', () => ({
  BlurView: (props: Record<string, unknown>) => createElement('BlurView', props),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))

vi.mock('../../hooks/use-modal-drag-dismiss', () => ({
  useModalDragDismiss: (args: { onDismiss: () => void }) => {
    mocks.dragArgs.current = args
    return {}
  },
}))

vi.mock('../../../modules/language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('./trial-whole-moon-glyph', () => ({
  TrialWholeMoonGlyph: () => createElement('TrialWholeMoonGlyph', null),
}))

vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) =>
    createElement('Button', props),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

import { TrialEndingModal } from './trial-ending-modal'

type Handlers = { onSeePlans: () => void; onStay: () => void }

const makeHandlers = (): Handlers => ({ onSeePlans: vi.fn(), onStay: vi.fn() })

const renderMoment = (handlers: Handlers): TestRenderer.ReactTestRenderer => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(TrialEndingModal, { visible: true, ...handlers }),
    )
  })
  return renderer
}

const hostName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

const hostsNamed = (
  renderer: TestRenderer.ReactTestRenderer,
  name: string,
): TestRenderer.ReactTestInstance[] =>
  renderer.root.findAll((node) => hostName(node) === name)

const press = (node: TestRenderer.ReactTestInstance): void => {
  act(() => {
    ;(node.props as { onPress: () => void }).onPress()
  })
}

describe('[TrialEndingModal] the composition', () => {
  beforeEach(() => {
    mocks.impactAsync.mockClear()
    mocks.dragArgs.current = null
  })

  it('Given the moment is visible, should render what stays free', () => {
    const renderer = renderMoment(makeHandlers())
    const bodies = hostsNamed(renderer, 'Text').map(
      (node) => (node.props as { children: unknown }).children,
    )

    expect(bodies).toContain('today.trial-ending.stays')
  })

  // Spelled out rather than derived from TRIAL_ENDING_BLOCKS: reading the
  // order off the same tuple the component renders from asserts nothing. If
  // these three reorder, the meaning of the screen changed, not its layout.
  it('Given the moment is visible, should read the fact, then what stays, then where the depth lives', () => {
    const renderer = renderMoment(makeHandlers())
    const bodies = hostsNamed(renderer, 'Text').map(
      (node) => (node.props as { children: unknown }).children,
    )

    expect(bodies).toEqual([
      'today.trial-ending.fact',
      'today.trial-ending.stays',
      'today.trial-ending.plus',
    ])
  })

  it('Given the moment is visible, should state what stays free above the offer', () => {
    const renderer = renderMoment(makeHandlers())
    const order = renderer.root
      .findAll((node) =>
        ['Text', 'Button', 'QuietAction'].includes(hostName(node)),
      )
      .map((node) =>
        hostName(node) === 'Text'
          ? ((node.props as { children: unknown }).children as string)
          : hostName(node),
      )

    expect(order).toContain('today.trial-ending.stays')
    expect(order).toContain('Button')
    expect(order.indexOf('today.trial-ending.stays')).toBeLessThan(
      order.indexOf('Button'),
    )
    expect(order.indexOf('Button')).toBeLessThan(
      order.indexOf('QuietAction'),
    )
  })

  it('Given the moment is visible, should carry the two named outcomes on its two controls', () => {
    const renderer = renderMoment(makeHandlers())

    expect(hostsNamed(renderer, 'Button')[0]?.props.label).toBe(
      'today.trial-ending.cta',
    )
    expect(hostsNamed(renderer, 'Button')[0]?.props.variant).toBeUndefined()
    expect(hostsNamed(renderer, 'QuietAction')[0]?.props.label).toBe(
      'today.trial-ending.stay',
    )
    expect(hostsNamed(renderer, 'QuietAction')[0]?.props.tone).toBe('tertiary')
  })

  it('Given the moment is visible, should announce itself without borrowing a header it does not have', () => {
    const renderer = renderMoment(makeHandlers())
    const container = renderer.root.find(
      (node) => (node.props as { accessibilityRole?: string }).accessibilityRole === 'alert',
    )

    expect(container.props.accessibilityLabel).toBe('today.trial-ending.label')
    expect(hostsNamed(renderer, 'Text').some((node) => node.props.accessibilityRole)).toBe(
      false,
    )
  })
})

describe('[TrialEndingModal] the exits', () => {
  beforeEach(() => {
    mocks.impactAsync.mockClear()
    mocks.dragArgs.current = null
  })

  it('Given a press on the pill, should take the plans branch', () => {
    const handlers = makeHandlers()
    const renderer = renderMoment(handlers)

    press(hostsNamed(renderer, 'Button')[0]!)

    expect(handlers.onSeePlans).toHaveBeenCalledTimes(1)
    expect(handlers.onStay).not.toHaveBeenCalled()
  })

  it('Given a press on the quiet action, should take the free branch', () => {
    const handlers = makeHandlers()
    const renderer = renderMoment(handlers)

    press(hostsNamed(renderer, 'QuietAction')[0]!)

    expect(handlers.onStay).toHaveBeenCalledTimes(1)
    expect(handlers.onSeePlans).not.toHaveBeenCalled()
  })

  it('Given a press on the backdrop, should take the free branch', () => {
    const handlers = makeHandlers()
    const renderer = renderMoment(handlers)

    press(hostsNamed(renderer, 'Pressable')[0]!)

    expect(handlers.onStay).toHaveBeenCalledTimes(1)
  })

  it('Given a drag past the release distance, should take the free branch', () => {
    const handlers = makeHandlers()
    renderMoment(handlers)

    act(() => {
      mocks.dragArgs.current!.onDismiss()
    })

    expect(handlers.onStay).toHaveBeenCalledTimes(1)
  })

  it('Given the Android back gesture, should take the free branch', () => {
    const handlers = makeHandlers()
    const renderer = renderMoment(handlers)

    act(() => {
      ;(
        renderer.root.find((node) => hostName(node) === 'Modal').props as {
          onRequestClose: () => void
        }
      ).onRequestClose()
    })

    expect(handlers.onStay).toHaveBeenCalledTimes(1)
  })

  it('Given a stray tap anywhere on the column, should take no branch — only the backdrop closes', () => {
    const handlers = makeHandlers()
    const renderer = renderMoment(handlers)
    const pressables = hostsNamed(renderer, 'Pressable')

    expect(pressables).toHaveLength(1)
    expect(pressables[0]?.props.accessible).toBe(false)
  })
})
