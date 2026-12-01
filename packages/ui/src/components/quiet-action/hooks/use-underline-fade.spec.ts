import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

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
    withTiming: vi.fn((toValue: number) => toValue),
  }
})

import { withTiming } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useUnderlineFade } from './use-underline-fade'

const renderFade = () => {
  let captured: ReturnType<typeof useUnderlineFade> | undefined
  const Probe = () => {
    captured = useUnderlineFade()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured!
}

describe('[useUnderlineFade]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given no touch, should keep the rule invisible at rest', () => {
    const { animatedStyle } = renderFade()

    expect(animatedStyle).toEqual({ opacity: 0 })
  })

  it('Given a press and a release, should breathe both directions on the same curve', () => {
    const { handlePressIn, handlePressOut } = renderFade()

    act(() => {
      handlePressIn()
      handlePressOut()
    })

    expect(withTiming).toHaveBeenNthCalledWith(1, 1, {
      duration: duration.normal,
      easing: easing.gentle,
    })
    expect(withTiming).toHaveBeenNthCalledWith(2, 0, {
      duration: duration.normal,
      easing: easing.gentle,
    })
  })
})
