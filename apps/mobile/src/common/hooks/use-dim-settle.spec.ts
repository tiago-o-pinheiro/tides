import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { duration, easing, opacity } from '@tides/styleguide'

const accessibility = vi.hoisted(() => ({ reduceMotion: false }))
const timings = vi.hoisted(
  () => [] as Array<{ to: number; duration: number; easing: unknown }>,
)

vi.mock('react-native-reanimated', () => {
  type Driven = { value: number }
  return {
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useSharedValue: (initial: number) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
    withTiming: (
      to: number,
      config: { duration: number; easing: unknown },
    ) => {
      timings.push({ to, duration: config.duration, easing: config.easing })
      return to
    },
    Easing: { bezier: () => (t: number) => t },
  }
})

vi.mock('./use-reduce-motion', () => ({
  useReduceMotion: () => accessibility.reduceMotion,
}))

import { useDimSettle } from './use-dim-settle'

const Probe = ({ dimmed }: { dimmed: boolean }) => {
  observed = useDimSettle(dimmed) as unknown as { opacity: number }
  return null
}

let observed: { opacity: number }

const mount = (dimmed: boolean) => {
  timings.length = 0
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(Probe, { dimmed }))
  })
  return tree!
}

const setDimmed = (tree: TestRenderer.ReactTestRenderer, dimmed: boolean) => {
  act(() => {
    tree.update(createElement(Probe, { dimmed }))
  })
  act(() => {
    tree.update(createElement(Probe, { dimmed }))
  })
}

describe('[useDimSettle]', () => {
  it('Given a dimmed mount, should start already receded rather than fading in from full presence', () => {
    mount(true)
    expect(observed.opacity).toBe(opacity.unset)
    expect(timings.every((timing) => timing.to === opacity.unset)).toBe(true)
  })

  it('Given a present mount, should start at full presence', () => {
    mount(false)
    expect(observed.opacity).toBe(opacity.set)
  })

  it('Given the value becomes set, should ease up over the gentle span', () => {
    const tree = mount(true)
    timings.length = 0
    setDimmed(tree, false)
    expect(observed.opacity).toBe(opacity.set)
    expect(timings[0]).toEqual({
      to: opacity.set,
      duration: duration.gentle,
      easing: easing.gentle,
    })
  })

  it('Given the value is cleared, should ease back down rather than snapping', () => {
    const tree = mount(false)
    timings.length = 0
    setDimmed(tree, true)
    expect(observed.opacity).toBe(opacity.unset)
    expect(timings[0]).toEqual({
      to: opacity.unset,
      duration: duration.gentle,
      easing: easing.gentle,
    })
  })

  it('Given reduced motion, should assign both directions instantly', () => {
    accessibility.reduceMotion = true
    const tree = mount(true)
    timings.length = 0
    setDimmed(tree, false)
    expect(observed.opacity).toBe(opacity.set)
    setDimmed(tree, true)
    expect(observed.opacity).toBe(opacity.unset)
    expect(timings).toHaveLength(0)
    accessibility.reduceMotion = false
  })
})
