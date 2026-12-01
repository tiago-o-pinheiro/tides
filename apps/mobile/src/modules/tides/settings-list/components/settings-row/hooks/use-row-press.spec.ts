import { describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { opacity } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  impactAsync: vi.fn(() => Promise.resolve()),
}))

vi.mock('react-native-reanimated', () => {
  type Driven = { value: number }
  return {
    Easing: { bezier: () => (t: number) => t },
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useSharedValue: (initial: number) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
    withTiming: (toValue: number) => toValue,
    interpolate: (value: number, input: number[], output: number[]) =>
      value >= (input[1] ?? 1) ? output[1] : output[0],
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))

import { useRowPress } from './use-row-press'

type Args = Parameters<typeof useRowPress>[0]

const renderRowPress = (args: Args) => {
  let captured: ReturnType<typeof useRowPress> | undefined
  const Probe = () => {
    captured = useRowPress(args)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured!
}

describe('[useRowPress]', () => {
  it('Given dim, should fade the row content to the disabled opacity', () => {
    const { contentStyle } = renderRowPress({ dim: true, washColor: '#000' })
    expect((contentStyle as { opacity: number }).opacity).toBeCloseTo(opacity.disabled)
  })

  it('Given not dim, should keep the row content at full opacity at rest', () => {
    const { contentStyle } = renderRowPress({ dim: false, washColor: '#000' })
    expect((contentStyle as { opacity: number }).opacity).toBe(1)
  })

  it('Given no onPress, should not fire a haptic or throw when pressed', () => {
    const { press } = renderRowPress({ dim: false, washColor: '#000' })
    expect(() => press.handlePress()).not.toThrow()
    expect(mocks.impactAsync).not.toHaveBeenCalled()
  })

  it('Given onPress, should fire it paired with a light haptic', () => {
    const onPress = vi.fn()
    const { press } = renderRowPress({ dim: false, washColor: '#000', onPress })
    press.handlePress()
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
  })
})
