import { describe, expect, it, vi } from 'vitest'
import { createElement, createRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: mockPrimitive('AnimatedView') },
    Easing: { bezier: () => (t: number) => t, linear: (t: number) => t },
    runOnJS:
      <Args extends unknown[]>(fn: (...args: Args) => void) =>
      (...args: Args) =>
        fn(...args),
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useSharedValue: (initial: number) => ({ value: initial }),
    withTiming: (
      toValue: number,
      _config: unknown,
      callback?: (finished: boolean) => void,
    ) => {
      callback?.(true)
      return toValue
    },
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))

import { HoldToDelete, type HoldToDeleteHandle } from './hold-to-delete'

const baseProps = {
  label: 'Press and hold to delete',
  holdingLabel: 'Keep holding…',
  doneLabel: 'Delete account',
  accessibilityLabel: 'Delete account',
  accessibilityHint: 'Press and hold to delete',
}

describe('[HoldToDelete]', () => {
  it('Given a press that runs to completion, should show the done label and fire onCommit', () => {
    const onCommit = vi.fn()
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(createElement(HoldToDelete, { ...baseProps, onCommit }))
    })
    const pressable = tree!.root.findByType('Pressable' as never)
    act(() => {
      ;(pressable.props as { onPressIn: () => void }).onPressIn()
    })
    expect(onCommit).toHaveBeenCalledTimes(1)
    const text = tree!.root.findByType('Text' as never)
    expect(text.props.children).toBe(baseProps.doneLabel)
  })

  it('Given a ref, should expose a reset that returns the label to rest', () => {
    const onCommit = vi.fn()
    const ref = createRef<HoldToDeleteHandle>()
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(createElement(HoldToDelete, { ...baseProps, onCommit, ref }))
    })
    const pressable = tree!.root.findByType('Pressable' as never)
    act(() => {
      ;(pressable.props as { onPressIn: () => void }).onPressIn()
    })
    act(() => {
      ref.current?.reset()
    })
    const text = tree!.root.findByType('Text' as never)
    expect(text.props.children).toBe(baseProps.label)
  })
})
