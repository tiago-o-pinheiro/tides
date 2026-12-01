import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => ({
  Platform: { OS: 'ios', select: (choices: Record<string, unknown>) => choices.ios },
  Pressable: (props: Record<string, unknown>) => createElement('RNPressable', props),
  StyleSheet: { create: (styles: unknown) => styles, absoluteFillObject: { position: 'absolute' } },
}))

const env = vi.hoisted(() => ({ reduceMotion: false }))
vi.mock('../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => env.reduceMotion }))
vi.mock('../../hooks/use-theme', () => ({
  useTheme: () => ({ colors: { material: { cardWashPress: 'wash-ink' } } }),
}))

vi.mock('react-native-reanimated', () => ({
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props) },
  Easing: { bezier: () => (progress: number) => progress },
  useAnimatedStyle: (factory: () => unknown) => factory(),
  useSharedValue: (initial: number) => {
    const ref = useRef<{ value: number } | null>(null)
    if (!ref.current) ref.current = { value: initial }
    return ref.current
  },
  withTiming: vi.fn((toValue: number) => toValue),
}))

import { withTiming } from 'react-native-reanimated'
import { duration, easing, pressScale } from '@tides/styleguide'
import { Pressable } from './pressable'

const renderPressable = (props: Record<string, unknown> = {}) => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(Pressable, { ...props, children: null }))
  })
  return tree!.root.findByType('RNPressable' as never).props
}

describe('[Pressable]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given a finger lands, should settle toward the default press scale on the gentle curve', () => {
    const { onPressIn } = renderPressable()

    act(() => onPressIn())

    expect(withTiming).toHaveBeenCalledWith(pressScale.default, {
      duration: duration.fast,
      easing: easing.gentle,
    })
  })

  it('Given the subtle variant, should settle toward the subtle press scale', () => {
    const { onPressIn } = renderPressable({ subtle: true })

    act(() => onPressIn())

    expect(withTiming).toHaveBeenCalledWith(pressScale.subtle, expect.anything())
  })

  it('Given the finger lifts, should return to rest scale', () => {
    const { onPressOut } = renderPressable()

    act(() => onPressOut())

    expect(withTiming).toHaveBeenCalledWith(1, {
      duration: duration.fast,
      easing: easing.gentle,
    })
  })

  it('Given disabled, should forward the disabled state to the native pressable', () => {
    const onPress = vi.fn()
    const props = renderPressable({ disabled: true, onPress })

    expect(props.disabled).toBe(true)
    expect(props.onPress).toBe(onPress)
  })

  it('Given the accessibility props, should forward all four to the native pressable', () => {
    const accessibilityState = { disabled: false }
    const props = renderPressable({
      accessibilityRole: 'button',
      accessibilityLabel: 'label',
      accessibilityHint: 'hint',
      accessibilityState,
    })

    expect(props).toMatchObject({
      accessibilityRole: 'button',
      accessibilityLabel: 'label',
      accessibilityHint: 'hint',
      accessibilityState,
    })
  })
})

describe('[Pressable] reduce motion', () => {
  const mountWash = (props: Record<string, unknown>) => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(createElement(Pressable, { ...props, children: null }))
    })
    return tree!
  }
  const overlays = (tree: TestRenderer.ReactTestRenderer) =>
    tree.root
      .findAllByType('AnimatedView' as never)
      .filter((node) => node.props.pointerEvents === 'none')

  const rerender = (tree: TestRenderer.ReactTestRenderer) =>
    act(() => tree.update(createElement(Pressable, { children: null })))

  beforeEach(() => {
    vi.clearAllMocks()
    env.reduceMotion = false
  })

  it('Given no prop and reduce motion on, should not scale and should wash instantly while pressed', () => {
    env.reduceMotion = true
    const tree = mountWash({})
    const { onPressIn, onPressOut } = tree.root.findByType('RNPressable' as never).props

    expect(overlays(tree)[0]!.props.style[3]).toEqual({ opacity: 0 })
    act(() => onPressIn())
    rerender(tree)
    expect(withTiming).not.toHaveBeenCalled()
    expect(overlays(tree)[0]!.props.style[3]).toEqual({ opacity: 1 })
    expect(overlays(tree)[0]!.props.style[2]).toEqual({ backgroundColor: 'wash-ink' })
    act(() => onPressOut())
    rerender(tree)
    expect(overlays(tree)[0]!.props.style[3]).toEqual({ opacity: 0 })
    const surface = tree.root.findAllByType('AnimatedView' as never)[0]!
    expect(JSON.stringify(surface.props.style)).not.toContain('scale')
  })

  it('Given no prop and reduce motion off, should keep the scale press and render no overlay', () => {
    const tree = mountWash({})

    act(() => tree.root.findByType('RNPressable' as never).props.onPressIn())

    expect(withTiming).toHaveBeenCalledWith(pressScale.default, expect.anything())
    expect(overlays(tree)).toHaveLength(0)
  })

  it('Given reduceMotionWash false and reduce motion on, should opt out and keep the scale press', () => {
    env.reduceMotion = true
    const tree = mountWash({ reduceMotionWash: false })

    act(() => tree.root.findByType('RNPressable' as never).props.onPressIn())

    expect(withTiming).toHaveBeenCalledWith(pressScale.default, expect.anything())
    expect(overlays(tree)).toHaveLength(0)
  })

  it('Given a style with radii, should shape the wash from them, per corner included', () => {
    env.reduceMotion = true
    const tree = mountWash({ style: [{ borderRadius: 16 }, { borderTopLeftRadius: 4, padding: 8 }] })

    expect(overlays(tree)[0]!.props.style[1]).toEqual({ borderRadius: 16, borderTopLeftRadius: 4 })
  })

  it('Given a style without radii, should wash a plain rectangle', () => {
    env.reduceMotion = true
    const tree = mountWash({ style: { padding: 8 } })

    expect(overlays(tree)[0]!.props.style[1]).toEqual({})
  })

  it('Given washRadius, should use it over the style radii', () => {
    env.reduceMotion = true
    const tree = mountWash({ style: { borderRadius: 16 }, washRadius: 9 })

    expect(overlays(tree)[0]!.props.style[1]).toEqual({ borderRadius: 9 })
  })
})
