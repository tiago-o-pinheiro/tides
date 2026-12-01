import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const motion = vi.hoisted(() => ({ reduced: false }))
const level = vi.hoisted(() => ({ current: { value: 1 } as { value: unknown } }))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
  cancelAnimation: vi.fn(),
  useAnimatedStyle: (factory: () => unknown) => factory,
  useSharedValue: (initial: number) => {
    const ref = useRef<{ value: unknown } | null>(null)
    if (!ref.current) ref.current = { value: initial }
    level.current = ref.current
    return ref.current
  },
  withRepeat: vi.fn((animation: unknown, count: number, reverse: boolean) => ({ animation, count, reverse })),
  withSequence: vi.fn((...steps: unknown[]) => steps),
  withTiming: vi.fn((toValue: number, config: unknown) => ({ toValue, config })),
}))
vi.mock('./use-reduce-motion', () => ({ useReduceMotion: () => motion.reduced }))

import { cancelAnimation, withRepeat, withTiming } from 'react-native-reanimated'
import { duration, easing, opacity } from '@tides/styleguide'
import { useBreath } from './use-breath'

const mount = (active: boolean) => {
  const Probe = () => {
    useBreath(active)
    return null
  }
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(Probe))
  })
  return tree
}

describe('[useBreath]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    motion.reduced = false
  })

  it('Given it is active, should loop peak to floor and back on the signature curve, each way over the breath duration', () => {
    mount(true)

    expect(withTiming).toHaveBeenCalledWith(opacity.wait.floor, { duration: duration.breath, easing: easing.sweep })
    expect(withTiming).toHaveBeenCalledWith(opacity.wait.peak, { duration: duration.breath, easing: easing.sweep })
    expect(withRepeat).toHaveBeenCalledWith(expect.anything(), -1, false)
  })

  it('Given it is not active, should hold full opacity with no loop', () => {
    mount(false)

    expect(withRepeat).not.toHaveBeenCalled()
    expect(level.current.value).toBe(1)
  })

  it('Given Reduce Motion, should hold full opacity with no loop', () => {
    motion.reduced = true
    mount(true)

    expect(withRepeat).not.toHaveBeenCalled()
    expect(level.current.value).toBe(1)
    expect(cancelAnimation).toHaveBeenCalled()
  })
})
