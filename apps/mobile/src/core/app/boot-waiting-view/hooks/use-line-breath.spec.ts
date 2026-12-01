import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({ reduceMotion: false }))

vi.mock('react-native-reanimated', () => {
  type Driven = { value: number }
  return {
    Easing: {
      bezier: () => (t: number) => t,
      inOut: (fn: unknown) => fn,
      sin: (t: number) => t,
    },
    cancelAnimation: vi.fn(),
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useSharedValue: (initial: number) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
    withSequence: vi.fn((...steps: unknown[]) => steps),
    withRepeat: vi.fn((step: unknown) => step),
    withTiming: vi.fn((toValue: number) => toValue),
  }
})

vi.mock('../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

import { withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { useLineBreath } from './use-line-breath'

const renderBreath = (show: boolean) => {
  let captured: ReturnType<typeof useLineBreath> | undefined
  const Probe = () => {
    captured = useLineBreath(show)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured!
}

describe('[useLineBreath]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given the line is not shown yet, should not start any animation', () => {
    renderBreath(false)

    expect(withSequence).not.toHaveBeenCalled()
  })

  it('Given the line is shown, should reveal-in then breathe between full opacity and the floor', () => {
    renderBreath(true)

    expect(withTiming).toHaveBeenCalledWith(1, { duration: duration.gentle, easing: easing.silk })
    expect(withTiming).toHaveBeenCalledWith(
      0.62,
      expect.objectContaining({ duration: duration.breath }),
    )
    expect(withRepeat).toHaveBeenCalledWith(expect.anything(), -1, true)
    expect(withSequence).toHaveBeenCalled()
  })

  it('Given reduced motion, should pin at full opacity with no breathing loop', () => {
    mocks.reduceMotion = true

    renderBreath(true)

    expect(withSequence).not.toHaveBeenCalled()
    mocks.reduceMotion = false
  })
})
