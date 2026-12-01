import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { duration } from '@tides/styleguide'
import { INTERACTIVE_OPACITY_THRESHOLD, useLowerChromeReveal } from './use-lower-chrome-reveal'

const mocks = vi.hoisted(() => ({
  reducedMotion: false,
  react: null as null | ((next: number, previous: number | null) => void),
}))

vi.mock('react-native-reanimated', () => ({
  useReducedMotion: () => mocks.reducedMotion,
  useSharedValue: (initial: unknown) => ({ value: initial }),
  useAnimatedStyle: (fn: () => unknown) => ({ value: fn() }),
  useAnimatedReaction: (
    _prepare: () => unknown,
    react: (next: number, previous: number | null) => void,
  ) => {
    mocks.react = react
  },
  runOnJS:
    <Fn extends (...args: never[]) => unknown>(fn: Fn) =>
    (...args: Parameters<Fn>) =>
      fn(...args),
  withDelay: (_delay: unknown, value: unknown) => value,
  withTiming: (value: unknown) => value,
  Easing: { bezier: () => (t: number) => t },
}))

const renderHook = (ready: boolean) => {
  let captured: ReturnType<typeof useLowerChromeReveal> | undefined
  let renderer: TestRenderer.ReactTestRenderer
  const Probe = ({ ready: r }: { ready: boolean }) => {
    captured = useLowerChromeReveal(r)
    return null
  }
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { ready }))
  })
  return {
    get result() {
      return captured!
    },
    rerender: (nextReady: boolean) => {
      act(() => {
        renderer.update(createElement(Probe, { ready: nextReady }))
      })
    },
  }
}

describe('[useLowerChromeReveal]', () => {
  beforeEach(() => {
    mocks.reducedMotion = false
    mocks.react = null
  })

  it('Given the dial is already ready at mount, should be interactive immediately', () => {
    const { result } = renderHook(true)

    expect(result.interactive).toBe(true)
  })

  it('Given the dial is not ready, should not be interactive', () => {
    const { result } = renderHook(false)

    expect(result.interactive).toBe(false)
  })

  it('Given the dial becomes ready and the opacity is still below the threshold, should stay non-interactive', () => {
    const hook = renderHook(false)
    hook.rerender(true)

    act(() => {
      mocks.react!(INTERACTIVE_OPACITY_THRESHOLD - 0.1, 0)
    })

    expect(hook.result.interactive).toBe(false)
  })

  it('Given the opacity crosses the threshold upward, should become interactive', () => {
    const hook = renderHook(false)
    hook.rerender(true)

    act(() => {
      mocks.react!(INTERACTIVE_OPACITY_THRESHOLD + 0.1, 0)
    })

    expect(hook.result.interactive).toBe(true)
  })

  it('Given the opacity crosses the threshold downward, should become non-interactive', () => {
    const hook = renderHook(true)

    act(() => {
      mocks.react!(INTERACTIVE_OPACITY_THRESHOLD - 0.1, 1)
    })

    expect(hook.result.interactive).toBe(false)
  })
})

describe('[useLowerChromeReveal] safety net', () => {
  beforeEach(() => {
    mocks.reducedMotion = false
    mocks.react = null
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the reveal becomes ready and no reaction ever fires, should still become interactive once the reveal timings have elapsed', () => {
    const hook = renderHook(false)
    hook.rerender(true)

    expect(hook.result.interactive).toBe(false)

    act(() => {
      vi.advanceTimersByTime(duration.background + duration.slow)
    })

    expect(hook.result.interactive).toBe(true)
  })
})
