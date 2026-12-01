import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const motion = vi.hoisted(() => ({ reduced: false }))

vi.mock('react-native-reanimated', () => {
  type Driven = { value: unknown }
  return {
    Easing: { bezier: () => (t: number) => t },
    useAnimatedStyle: (fn: () => unknown) => fn,
    useSharedValue: (initial: number) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
    withTiming: vi.fn((toValue: number, config: unknown) => ({ toValue, config })),
  }
})

vi.mock('./use-reduce-motion', () => ({ useReduceMotion: () => motion.reduced }))

import { withTiming } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { usePressWash } from './use-press-wash'

const renderWash = () => {
  let captured: ReturnType<typeof usePressWash> | undefined
  const Probe = () => {
    captured = usePressWash()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  const wash = captured!
  return {
    ...wash,
    opacity: () => (wash.washStyle as unknown as () => { opacity: unknown })().opacity,
  }
}

describe('[usePressWash]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    motion.reduced = false
  })

  it('Given no touch, should leave the wash invisible', () => {
    expect(renderWash().opacity()).toBe(0)
  })

  it('Given a finger lands, should rise in the gentle duration on the decelerating curve', () => {
    const wash = renderWash()

    act(() => wash.handlePressIn())

    expect(withTiming).toHaveBeenCalledWith(1, { duration: duration.gentle, easing: easing.gentle })
    expect(wash.opacity()).toEqual({
      toValue: 1,
      config: { duration: 220, easing: easing.gentle },
    })
  })

  it('Given the finger lifts, should settle in the background duration on the same curve', () => {
    const wash = renderWash()

    act(() => {
      wash.handlePressIn()
      wash.handlePressOut()
    })

    expect(withTiming).toHaveBeenLastCalledWith(0, {
      duration: duration.background,
      easing: easing.gentle,
    })
    expect(duration.background).toBe(320)
  })

  it('Given reduced motion, should hold the wash on while the finger is down and drop it at once', () => {
    motion.reduced = true
    const wash = renderWash()

    act(() => wash.handlePressIn())
    expect(wash.opacity()).toBe(1)

    act(() => wash.handlePressOut())
    expect(wash.opacity()).toBe(0)
    expect(withTiming).not.toHaveBeenCalled()
  })
})
