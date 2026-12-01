import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  reduceMotion: false,
  calls: [] as Array<{ toValue: number; config: { duration: number; easing: unknown } }>,
}))

vi.mock('react-native', () => ({
  useWindowDimensions: () => ({ height: 800 }),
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
}))

vi.mock('../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

import { usePaywallTransition } from './use-paywall-transition'

type Args = Parameters<typeof usePaywallTransition>[0]

const renderPaywall = (args: Args) => {
  let captured: ReturnType<typeof usePaywallTransition> | undefined
  const Probe = (props: Args) => {
    captured = usePaywallTransition(props)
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

describe('[usePaywallTransition] full motion', () => {
  it('Given the paywall opens, should arrive on stage 420 / silk', () => {
    renderPaywall({ open: true, onClosed: () => {} })

    expect(mocks.calls[0]).toEqual({ toValue: 1, config: { duration: 420, easing: 'silk-curve' } })
  })

  it('Given the paywall closes, should depart on background 320 / exit — never the old slower breeze', () => {
    const hook = renderPaywall({ open: true, onClosed: () => {} })
    mocks.calls = []

    hook.rerender({ open: false, onClosed: () => {} })

    expect(mocks.calls[0]).toEqual({ toValue: 0, config: { duration: 320, easing: 'exit-curve' } })
  })
})

describe('[usePaywallTransition] reduced motion — one rule, everywhere', () => {
  it('Given reduced motion, open and close should both be duration.normal / easing.gentle', () => {
    mocks.reduceMotion = true
    const hook = renderPaywall({ open: true, onClosed: () => {} })
    expect(mocks.calls[0]).toEqual({ toValue: 1, config: { duration: 180, easing: 'gentle-curve' } })

    mocks.calls = []
    hook.rerender({ open: false, onClosed: () => {} })
    expect(mocks.calls[0]).toEqual({ toValue: 0, config: { duration: 180, easing: 'gentle-curve' } })
  })

  it('Given reduced motion, the style should carry opacity only — no translate', () => {
    mocks.reduceMotion = true
    const hook = renderPaywall({ open: true, onClosed: () => {} })

    expect(hook.result.style).toEqual({ opacity: 1 })
  })
})
