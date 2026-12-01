import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors, pressScale } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  impactAsync: vi.fn(() => Promise.resolve()),
}))

vi.mock('react-native-reanimated', () => {
  type Driven = { value: number }
  return {
    useAnimatedStyle: (fn: () => unknown) => fn,
    useSharedValue: (initial: number) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
    withTiming: (toValue: number) => toValue,
    interpolateColor: (value: number, _input: number[], output: string[]) =>
      value >= 1 ? output[1] : output[0],
    Easing: { bezier: () => (t: number) => t },
  }
})

vi.mock('../../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))

import { usePressAnimation } from './use-press-animation'

type Options = Parameters<typeof usePressAnimation>[0]

const renderPress = (options: Options) => {
  let captured: ReturnType<typeof usePressAnimation> | undefined
  const Probe = () => {
    captured = usePressAnimation(options)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  const press = captured!
  return {
    press,
    style: () => (press.animatedStyle as unknown as () => Record<string, unknown>)(),
  }
}

describe('[usePressAnimation]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given any caller, should hand back four values and keep its press state to itself', () => {
    const { press } = renderPress({})

    expect(Object.keys(press).sort()).toEqual(
      ['animatedStyle', 'handlePress', 'handlePressIn', 'handlePressOut'].sort(),
    )
  })

  it('Given no ladder progress, should only breathe the scale and paint no fill', () => {
    const { press, style } = renderPress({})

    act(() => press.handlePressIn())

    expect(style()).toEqual({ transform: [{ scale: pressScale.default }] })
  })

  it('Given the secondary ladder, should rest on the button surface and deepen to the quiet wash under a finger', () => {
    const { press, style } = renderPress({ primaryProgress: { value: 0 } as never })

    expect(style().backgroundColor).toBe(colors.surface.button)
    act(() => press.handlePressIn())
    expect(style().backgroundColor).toBe(colors.material.quietWashPress)
  })

  it('Given the primary ladder, should climb from the sage rest to the press sage', () => {
    const { press, style } = renderPress({ primaryProgress: { value: 1 } as never })

    expect(style().backgroundColor).toBe(colors.sage.emph)
    act(() => press.handlePressIn())
    expect(style().backgroundColor).toBe(colors.sage.press)
  })

  it('Given the secondary ladder is disabled, should rest on the ink wash and ignore a finger', () => {
    const { press, style } = renderPress({ disabled: true, primaryProgress: { value: 0 } as never })

    act(() => press.handlePressIn())

    expect(style().backgroundColor).toBe(colors.ink.wash)
  })

  it('Given a press with an action, should fire one light haptic before the action', () => {
    const onPress = vi.fn()
    const { press } = renderPress({ onPress })

    act(() => press.handlePress())

    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})
