import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  reduceMotion: false,
  calls: [] as Array<{ toValue: number; config: { duration: number; easing: unknown } }>,
}))

vi.mock('react-native-reanimated', () => {
  type Driven = { value: number }
  return {
    runOnJS:
      <Args extends unknown[]>(fn: (...args: Args) => void) =>
      (...args: Args) =>
        fn(...args),
    useAnimatedStyle: (factory: () => Record<string, unknown>) =>
      new Proxy(factory(), {
        get: (_target, prop: string) => factory()[prop],
      }),
    useSharedValue: (initial: number) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
    withTiming: (
      toValue: number,
      config: { duration: number; easing: unknown },
      callback?: (finished: boolean) => void,
    ) => {
      mocks.calls.push({ toValue, config })
      callback?.(true)
      return toValue
    },
  }
})

vi.mock('@tides/styleguide', () => ({
  duration: { normal: 180, stage: 420, background: 320 },
  easing: { silk: 'silk-curve', exit: 'exit-curve', gentle: 'gentle-curve' },
  revealTranslateY: 6,
}))

vi.mock('./use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

import { useSurfaceTransition } from './use-surface-transition'

type Args = Parameters<typeof useSurfaceTransition>[0]

const renderSurface = (args: Args) => {
  let captured: ReturnType<typeof useSurfaceTransition> | undefined
  const Probe = (props: Args) => {
    captured = useSurfaceTransition(props)
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, args))
  })
  return {
    get result() {
      return captured!
    },
    rerender: (next: Args) => {
      act(() => {
        renderer.update(createElement(Probe, next))
      })
    },
  }
}

beforeEach(() => {
  mocks.calls = []
  mocks.reduceMotion = false
})

describe('[useSurfaceTransition] full motion — opacity and translateY share one timing', () => {
  it('Given the surface opens, both channels should arrive on stage 420 / silk', () => {
    renderSurface({ open: true, onClosed: () => {} })

    expect(mocks.calls).toEqual([
      { toValue: 1, config: { duration: 420, easing: 'silk-curve' } },
      { toValue: 0, config: { duration: 420, easing: 'silk-curve' } },
    ])
  })

  it('Given the surface closes, both channels should depart on background 320 / exit, travelling revealTranslateY', () => {
    const hook = renderSurface({ open: true, onClosed: () => {} })
    mocks.calls = []

    hook.rerender({ open: false, onClosed: () => {} })

    expect(mocks.calls).toEqual([
      { toValue: 6, config: { duration: 320, easing: 'exit-curve' } },
      { toValue: 0, config: { duration: 320, easing: 'exit-curve' } },
    ])
  })
})

describe('[useSurfaceTransition] reduced motion — opacity only, no travel', () => {
  it('Given reduced motion, should animate opacity alone at duration.normal / easing.gentle, both directions', () => {
    mocks.reduceMotion = true
    const hook = renderSurface({ open: true, onClosed: () => {} })
    expect(mocks.calls).toEqual([
      { toValue: 1, config: { duration: 180, easing: 'gentle-curve' } },
    ])

    mocks.calls = []
    hook.rerender({ open: false, onClosed: () => {} })
    expect(mocks.calls).toEqual([
      { toValue: 0, config: { duration: 180, easing: 'gentle-curve' } },
    ])
  })

  it('Given reduced motion, the style should carry opacity only — no transform key', () => {
    mocks.reduceMotion = true
    const hook = renderSurface({ open: true, onClosed: () => {} })

    expect(hook.result.surfaceStyle.opacity).toBe(1)
    expect((hook.result.surfaceStyle as { transform?: unknown }).transform).toBeUndefined()
  })
})
