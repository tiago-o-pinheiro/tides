import { describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('expo-haptics', () => ({
  ImpactFeedbackStyle: { Light: 'light' },
  impactAsync: () => Promise.resolve(),
}))

vi.mock('react-native-reanimated', () => {
  type Driven = { value: number }
  return {
    Easing: { linear: (t: number) => t, bezier: () => (t: number) => t },
    runOnJS:
      <Args extends unknown[]>(fn: (...args: Args) => void) =>
      (...args: Args) =>
        fn(...args),
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useSharedValue: (initial: number) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
    withTiming: (
      toValue: number,
      _config: unknown,
      callback?: (finished: boolean) => void,
    ) => {
      callback?.(true)
      return toValue
    },
  }
})

import { useHoldToCommit } from './use-hold-to-commit'

const renderHold = (onCommit: () => void) => {
  let hook: ReturnType<typeof useHoldToCommit> | undefined
  const Probe = () => {
    hook = useHoldToCommit({ onCommit })
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe))
  })
  return { hook: hook!, renderer: renderer! }
}

describe('[useHoldToCommit]', () => {
  it('Given start runs to completion, should fire onCommit exactly once', () => {
    const onCommit = vi.fn()
    const { hook, renderer } = renderHold(onCommit)

    act(() => {
      hook.start()
    })

    expect(onCommit).toHaveBeenCalledTimes(1)
    renderer.unmount()
  })

  it('Given commit already fired, a second start should not fire again', () => {
    const onCommit = vi.fn()
    const { hook, renderer } = renderHold(onCommit)

    act(() => {
      hook.start()
      hook.start()
    })

    expect(onCommit).toHaveBeenCalledTimes(1)
    renderer.unmount()
  })

  it('Given reset after a commit, a later start should fire again', () => {
    const onCommit = vi.fn()
    const { hook, renderer } = renderHold(onCommit)

    act(() => {
      hook.start()
    })
    act(() => {
      hook.reset()
    })
    act(() => {
      hook.start()
    })

    expect(onCommit).toHaveBeenCalledTimes(2)
    renderer.unmount()
  })
})
