import { describe, expect, it, vi } from 'vitest'
import { createElement, useRef, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { pressScale, sizes } from '@tides/styleguide'

const reduceMotion = vi.hoisted(() => ({ current: false }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    Pressable: primitive('Pressable'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => ({
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props, props.children as ReactNode) },
  useAnimatedStyle: (worklet: () => unknown) => worklet(),
  useSharedValue: (value: number) => useRef({ value }).current,
  withTiming: (value: number) => value,
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => reduceMotion.current }))

import { AvatarButton } from './avatar-button'

const mount = (onPress: () => void) => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(AvatarButton, { initial: 'M', onPress, accessibilityLabel: 'You' }),
    )
  })
  return tree!
}

describe('[AvatarButton]', () => {
  it('Given the person, should be a button named for the You destination with a 60dp touch zone', () => {
    const button = mount(() => {}).root.findByType('Pressable' as never)

    expect(button.props.accessibilityRole).toBe('button')
    expect(button.props.accessibilityLabel).toBe('You')
    expect(button.props.hitSlop).toEqual({ top: 8, bottom: 8, left: 8, right: 8 })
  })

  it('Given the token, should draw a 44 circle with an 18 initial', () => {
    const monogram = mount(() => {}).root.findByType('Text' as never)

    expect(sizes.avatar).toEqual({ size: 44, monogramFontSize: 18 })
    expect(monogram.props.style).toEqual(expect.arrayContaining([expect.objectContaining({ fontSize: sizes.avatar.monogramFontSize })]))
  })

  it('Given a press, should forward it and show the initial', () => {
    const onPress = vi.fn()
    const tree = mount(onPress)

    act(() => (tree.root.findByType('Pressable' as never).props.onPress as () => void)())

    expect(onPress).toHaveBeenCalledTimes(1)
    expect(tree.root.findByType('Text' as never).props.children).toBe('M')
  })

  it('Given a finger down, should settle the circle to the subtle press scale', () => {
    const tree = mount(() => {})

    act(() => (tree.root.findByType('Pressable' as never).props.onPressIn as () => void)())
    const style = tree.root.findByType('AnimatedView' as never).props.style as { transform: Array<{ scale: number }> }

    expect(style.transform[0]?.scale).toBe(1)
    act(() => tree.update(createElement(AvatarButton, { initial: 'M', onPress: () => {}, accessibilityLabel: 'You' })))
    const settled = tree.root.findByType('AnimatedView' as never).props.style as { transform: Array<{ scale: number }> }
    expect(settled.transform[0]?.scale).toBe(pressScale.subtle)
  })

  it('Given reduced motion turns on mid-press, should release the circle back to full size', () => {
    reduceMotion.current = false
    const tree = mount(() => {})
    const scaleOf = () =>
      (tree.root.findByType('AnimatedView' as never).props.style as { transform: Array<{ scale: number }> }).transform[0]?.scale
    act(() => (tree.root.findByType('Pressable' as never).props.onPressIn as () => void)())
    act(() => tree.update(createElement(AvatarButton, { initial: 'M', onPress: () => {}, accessibilityLabel: 'You' })))
    expect(scaleOf()).toBe(pressScale.subtle)

    reduceMotion.current = true
    act(() => tree.update(createElement(AvatarButton, { initial: 'M', onPress: () => {}, accessibilityLabel: 'You' })))
    act(() => tree.update(createElement(AvatarButton, { initial: 'M', onPress: () => {}, accessibilityLabel: 'You' })))

    expect(scaleOf()).toBe(1)
    reduceMotion.current = false
  })
})
