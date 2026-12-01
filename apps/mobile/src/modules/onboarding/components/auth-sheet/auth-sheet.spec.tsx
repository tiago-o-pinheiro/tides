import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes } from '@tides/styleguide'
import { AuthSheet } from './auth-sheet'

const WINDOW_HEIGHT = 852

const mocks = vi.hoisted(() => ({
  insets: { top: 40, bottom: 20, left: 0, right: 0 },
  panHandlers: { onEnd: undefined as ((event: unknown) => void) | undefined },
}))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    Modal: mockPrimitive('Modal'),
    StatusBar: mockPrimitive('StatusBar'),
    Keyboard: { addListener: () => ({ remove: () => {} }) },
    TextInput: { State: { currentlyFocusedInput: () => null } },
    StyleSheet: {
      create: (value: unknown) => value,
      absoluteFill: {},
      absoluteFillObject: {},
      hairlineWidth: 0.5,
    },
    Platform: { OS: 'ios', Version: 18 },
    useWindowDimensions: () => ({
      width: 393,
      height: WINDOW_HEIGHT,
      scale: 3,
      fontScale: 1,
    }),
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: {
      View: mockPrimitive('AnimatedView'),
      ScrollView: mockPrimitive('AnimatedScrollView'),
      createAnimatedComponent: (Component: unknown) => Component,
    },
    Easing: {
      bezier: () => (progress: number) => progress,
      inOut: (fn: unknown) => fn,
      sin: (progress: number) => progress,
    },
    runOnJS: (fn: (...args: never[]) => unknown) => (...args: never[]) => fn(...args),
    useSharedValue: (initial: unknown) => useRef({ value: initial }).current,
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useAnimatedScrollHandler: () => () => {},
    useDerivedValue: (fn: () => unknown) => ({ get value() { return fn() } }),
    useAnimatedReaction: () => {},
    withTiming: (toValue: unknown) => toValue,
  }
})

vi.mock('react-native-gesture-handler', () => {
  const chainable = (): Record<string, unknown> => {
    const gesture: Record<string, unknown> = {}
    gesture.activeOffsetY = () => gesture
    gesture.onBegin = (fn: () => void) => {
      fn()
      return gesture
    }
    gesture.onUpdate = () => gesture
    gesture.onEnd = (fn: (event: unknown) => void) => {
      mocks.panHandlers.onEnd = fn
      return gesture
    }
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
  useSafeAreaInsets: () => mocks.insets,
}))

vi.mock('../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => false,
}))

vi.mock('@tides/ui', () => ({
  SheetGrabber: () => createElement('SheetGrabber'),
  IconButton: (props: Record<string, unknown>) => createElement('IconButton', props),
}))

const TITLE = 'Why do I have to sign in?'
const CLOSE_LABEL = 'Close'
const ROW_HEIGHT = 60

const renderSheet = (
  extra: Record<string, unknown> = {},
): TestRenderer.ReactTestRenderer => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(AuthSheet, {
        visible: true,
        onClose: () => {},
        title: TITLE,
        closeA11yLabel: CLOSE_LABEL,
        children: [
          createElement('Row', { key: 'a' }),
          createElement('Row', { key: 'b' }),
          createElement('Row', { key: 'c' }),
        ],
        ...extra,
      }),
    )
  })
  return renderer!
}

const hostName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

const hostsNamed = (
  renderer: TestRenderer.ReactTestRenderer,
  name: string,
): TestRenderer.ReactTestInstance[] =>
  renderer.root.findAll((node) => hostName(node) === name)

const rowsOf = (
  renderer: TestRenderer.ReactTestRenderer,
): TestRenderer.ReactTestInstance[] =>
  hostsNamed(renderer, 'AnimatedView').filter((node) => {
    const style: unknown = node.props.style
    return typeof style === 'object' && style !== null && 'opacity' in style
  })

const measure = (
  renderer: TestRenderer.ReactTestRenderer,
  viewport: number,
  content: number,
): void => {
  const rows = rowsOf(renderer)
  act(() => {
    rows.forEach((row, index) => {
      row.props.onLayout({
        nativeEvent: { layout: { y: index * ROW_HEIGHT * 4, height: ROW_HEIGHT } },
      })
    })
    const scroll = hostsNamed(renderer, 'AnimatedScrollView')[0]!
    scroll.props.onLayout({ nativeEvent: { layout: { height: viewport } } })
    scroll.props.onContentSizeChange(0, content)
  })
}

const rowOpacities = (renderer: TestRenderer.ReactTestRenderer): number[] =>
  rowsOf(renderer).map((row) => row.props.style.opacity)

describe('AuthSheet', () => {
  beforeEach(() => {
    mocks.panHandlers.onEnd = undefined
  })

  it('Given a title, should render it as a header in the fixed header with a labelled close button', () => {
    const renderer = renderSheet()
    const title = hostsNamed(renderer, 'Text')[0]!
    expect(title.props.accessibilityRole).toBe('header')
    expect(title.props.children).toBe(TITLE)
    const close = hostsNamed(renderer, 'IconButton')[0]!
    expect(close.props.accessibilityLabel).toBe(CLOSE_LABEL)
    expect(close.props.glyph).toBe('close')
  })

  it('Given the close button, should call onClose', () => {
    const onClose = vi.fn()
    const renderer = renderSheet({ onClose })
    act(() => hostsNamed(renderer, 'IconButton')[0]!.props.onPress())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Given the backdrop, should call onClose when tapped', () => {
    const onClose = vi.fn()
    const renderer = renderSheet({ onClose })
    const backdrop = hostsNamed(renderer, 'Pressable')[0]!
    act(() => backdrop.props.onPress())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Given Android back or the VoiceOver escape gesture, should close through onClose', () => {
    const onClose = vi.fn()
    const renderer = renderSheet({ onClose })

    act(() => hostsNamed(renderer, 'Modal')[0]!.props.onRequestClose())
    act(() => hostsNamed(renderer, 'GestureHandlerRootView')[0]!.props.onAccessibilityEscape())

    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('Given a sign-in in flight, should ignore Android back and the VoiceOver escape gesture', () => {
    const onClose = vi.fn()
    const onBack = vi.fn()
    const renderer = renderSheet({ onClose, onBack, dismissLocked: true })

    act(() => hostsNamed(renderer, 'Modal')[0]!.props.onRequestClose())
    act(() => hostsNamed(renderer, 'GestureHandlerRootView')[0]!.props.onAccessibilityEscape())

    expect(onClose).not.toHaveBeenCalled()
    expect(onBack).not.toHaveBeenCalled()
  })

  it('Given an onBack, should route Android back and the escape gesture to it and leave the X and backdrop on onClose', () => {
    const onClose = vi.fn()
    const onBack = vi.fn()
    const renderer = renderSheet({ onClose, onBack })
    act(() => hostsNamed(renderer, 'Modal')[0]!.props.onRequestClose())
    act(() => hostsNamed(renderer, 'GestureHandlerRootView')[0]!.props.onAccessibilityEscape())
    expect(onBack).toHaveBeenCalledTimes(2)
    expect(onClose).not.toHaveBeenCalled()
    act(() => hostsNamed(renderer, 'IconButton')[0]!.props.onPress())
    act(() => hostsNamed(renderer, 'Pressable')[0]!.props.onPress())
    expect(onClose).toHaveBeenCalledTimes(2)
    expect(onBack).toHaveBeenCalledTimes(2)
  })

  it('Given a request in flight, should make the backdrop inert and keep the X closing', () => {
    const onClose = vi.fn()
    const renderer = renderSheet({ onClose, dismissLocked: true })
    expect(hostsNamed(renderer, 'Pressable')[0]!.props.onPress).toBeUndefined()
    act(() => hostsNamed(renderer, 'IconButton')[0]!.props.onPress())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Given a request in flight, should ignore a long pull down', () => {
    const onClose = vi.fn()
    renderSheet({ onClose, dismissLocked: true })
    act(() => mocks.panHandlers.onEnd?.({ translationY: 400, velocityY: 0 }))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('Given it is open, should set the status bar to the theme style', () => {
    const renderer = renderSheet()
    expect(hostsNamed(renderer, 'StatusBar')[0]!.props.barStyle).toBe('light-content')
    expect(hostsNamed(renderer, 'StatusBar')).toHaveLength(1)
  })

  it('Given it is closed, should not touch the status bar', () => {
    const renderer = renderSheet({ visible: false })
    expect(hostsNamed(renderer, 'StatusBar')).toHaveLength(0)
  })

  it('Given no leading node, should make the title the first child of the header', () => {
    const renderer = renderSheet()
    const title = hostsNamed(renderer, 'Text')[0]!
    const header = title.parent!
    expect(header.children[0]).toBe(title)
  })

  it('Given a long pull down at the top of the body, should call onClose', () => {
    const onClose = vi.fn()
    renderSheet({ onClose })
    act(() => mocks.panHandlers.onEnd?.({ translationY: 400, velocityY: 0 }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Given the sheet is not visible, should not mount the modal content', () => {
    const renderer = renderSheet({ visible: false })
    expect(hostsNamed(renderer, 'Modal')[0]!.props.visible).toBe(false)
  })

  it('Given a leading node and a foot, should render both outside the scrolling body', () => {
    const renderer = renderSheet({
      leading: createElement('Back'),
      foot: createElement('Foot'),
    })
    const scroll = hostsNamed(renderer, 'AnimatedScrollView')[0]!
    expect(scroll.findAll((node) => hostName(node) === 'Back')).toHaveLength(0)
    expect(scroll.findAll((node) => hostName(node) === 'Foot')).toHaveLength(0)
    expect(hostsNamed(renderer, 'Back')).toHaveLength(1)
    expect(hostsNamed(renderer, 'Foot')).toHaveLength(1)
  })

  it('Given a body that overflows, should scroll and fade the rows at the edges', () => {
    const renderer = renderSheet()
    measure(renderer, 200, 700)
    expect(hostsNamed(renderer, 'AnimatedScrollView')[0]!.props.scrollEnabled).toBe(true)
    const [first, , last] = rowOpacities(renderer)
    expect(first).toBe(1)
    expect(last).toBeLessThan(1)
  })

  it('Given a body that fits, should not scroll and keep every row fully opaque', () => {
    const renderer = renderSheet()
    measure(renderer, 400, 300)
    expect(hostsNamed(renderer, 'AnimatedScrollView')[0]!.props.scrollEnabled).toBe(false)
    expect(rowOpacities(renderer)).toEqual([1, 1, 1])
  })

  it('Given the tree, should mount no blur, mask or gradient layer', () => {
    const renderer = renderSheet()
    const names = renderer.root.findAll((node) => hostName(node) !== '').map(hostName)
    expect(names.filter((name) => /blur|mask|gradient/i.test(name))).toEqual([])
  })

  it('Given the viewport, should cap the sheet below the top clearance', () => {
    const renderer = renderSheet()
    const sheet = hostsNamed(renderer, 'AnimatedView').find(
      (node) =>
        Array.isArray(node.props.style) &&
        node.props.style.some(
          (entry: unknown) =>
            typeof entry === 'object' && entry !== null && 'maxHeight' in entry,
        ),
    )!
    const bounds = sheet.props.style.find(
      (entry: object) => 'maxHeight' in entry,
    )
    expect(bounds.maxHeight).toBe(WINDOW_HEIGHT - sizes.authSheet.top)
  })
})
