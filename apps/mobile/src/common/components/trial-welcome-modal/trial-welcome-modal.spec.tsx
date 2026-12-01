import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors, typography } from '@tides/styleguide'
import { TrialWelcomeModal } from './trial-welcome-modal'

const mocks = vi.hoisted(() => ({
  impactAsync: vi.fn(() => Promise.resolve()),
}))

vi.mock('@react-native-masked-view/masked-view', () => ({
  default: ({ children }: { children?: unknown }) => children ?? null,
}))

vi.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: Record<string, unknown>) => createElement('LinearGradient', props),
}))

vi.mock('react-native-svg', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props)
  return {
    default: primitive('Svg'),
    Circle: primitive('Circle'),
    Defs: primitive('Defs'),
    Line: primitive('Line'),
    Mask: primitive('Mask'),
    Path: primitive('Path'),
    Polygon: primitive('Polygon'),
    Rect: primitive('Rect'),
  }
})

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    ScrollView: mockPrimitive('ScrollView'),
    Modal: mockPrimitive('Modal'),
    StyleSheet: {
      create: (styles: unknown) => styles,
      absoluteFill: {},
      absoluteFillObject: {},
    },
    Platform: { OS: 'ios', Version: 18 },
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: {
      View: mockPrimitive('AnimatedView'),
      createAnimatedComponent: (Component: unknown) => Component,
    },
    runOnJS: (fn: (...args: never[]) => unknown) => (...args: never[]) => fn(...args),
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useSharedValue: (initial: unknown) => ({ value: initial }),
    useReducedMotion: () => false,
    interpolate: () => 0,
    withTiming: (
      toValue: unknown,
      _config?: unknown,
      callback?: (finished: boolean) => void,
    ) => {
      callback?.(true)
      return toValue
    },
    Easing: {
      bezier: () => (t: number) => t,
      inOut: (fn: unknown) => fn,
      sin: (t: number) => t,
    },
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
      Simultaneous: (...gestures: unknown[]) => gestures,
      Native: () => ({}),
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

vi.mock('expo-blur', () => ({
  BlurView: (props: Record<string, unknown>) => createElement('BlurView', props),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('./trial-crescent-glyph', () => ({
  TrialCrescentGlyph: () => null,
}))

vi.mock('../../../modules/language', () => ({
  useTranslate: () => (id: string) => id,
}))

const flush = async (): Promise<void> => {
  await act(async () => {})
}

describe('[TrialWelcomeModal]', () => {
  beforeEach(() => {
    mocks.impactAsync.mockClear()
  })

  it('Given the modal is visible, should read the title, opening, three depth, and after translation keys', async () => {
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(TrialWelcomeModal, { visible: true, onClose: vi.fn(), astrologyEnabled: true }),
      )
    })
    await flush()

    const text = renderer!.toJSON()
    const asString = JSON.stringify(text)

    expect(asString).toContain('today.trial-welcome.title')
    expect(asString).toContain('today.trial-welcome.opening')
    expect(asString).toContain('today.trial-welcome.depth-sky')
    expect(asString).toContain('today.trial-welcome.depth-reflection')
    expect(asString).toContain('today.trial-welcome.depth-patterns')
    expect(asString).toContain('today.trial-welcome.after')
    expect(asString).not.toContain('today.trial-welcome.body')
  })

  it('Given the astrology layer is off, should use the layer-off depth line', async () => {
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(TrialWelcomeModal, { visible: true, onClose: vi.fn(), astrologyEnabled: false }),
      )
    })
    await flush()

    const text = JSON.stringify(renderer!.toJSON())
    expect(text).toContain('today.trial-welcome.depth-sky.layerOff')
    expect(text).not.toContain('"today.trial-welcome.depth-sky"')
  })

  it('Given the modal is visible, should carry the close as a chrome word, never a pill', async () => {
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(TrialWelcomeModal, { visible: true, onClose: vi.fn(), astrologyEnabled: true }),
      )
    })
    await flush()

    const buttons = renderer!.root.findAllByProps({ accessibilityRole: 'button' })
    const closeButton = buttons.find(
      (node) => node.props.accessibilityLabel === 'today.trial-welcome.close',
    )
    expect(closeButton).toBeDefined()

    const [closeLabel] = renderer!.root
      .findAllByType('Text' as never)
      .filter(
        (node) =>
          (node.props as { children?: unknown }).children ===
          'today.trial-welcome.close',
      )
    expect(closeLabel!.props.style).toEqual([
      typography.action,
      { color: colors.text.tertiary },
    ])
  })

  it('Given a press on the explicit close button, should call onClose', async () => {
    const onClose = vi.fn()
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(TrialWelcomeModal, { visible: true, onClose, astrologyEnabled: true }),
      )
    })
    await flush()

    const buttons = renderer!.root.findAllByProps({ accessibilityRole: 'button' })
    const closeButton = buttons.find(
      (node) => node.props.accessibilityLabel === 'today.trial-welcome.close',
    )
    act(() => {
      closeButton!.props.onPress()
    })

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
  })

  it('Given the modal is visible, should mount its own gesture root around the content', async () => {
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(TrialWelcomeModal, { visible: true, onClose: vi.fn(), astrologyEnabled: true }),
      )
    })
    await flush()

    const rootViews = renderer!.root.findAllByType(
      'GestureHandlerRootView' as never,
    )

    expect(rootViews).toHaveLength(1)
    expect(rootViews[0]!.findAllByType('ScrollView' as never)).toHaveLength(1)
  })

  it('Given a press on the backdrop, should call onClose', async () => {
    const onClose = vi.fn()
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(TrialWelcomeModal, { visible: true, onClose, astrologyEnabled: true }),
      )
    })
    await flush()

    const [backdropPressable] = renderer!.root.findAllByType('Pressable' as never)
    expect(backdropPressable).toBeDefined()
    act(() => {
      backdropPressable!.props.onPress()
    })

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
