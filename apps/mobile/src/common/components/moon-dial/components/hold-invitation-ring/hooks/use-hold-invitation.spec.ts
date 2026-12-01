import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useHoldInvitation } from './use-hold-invitation'

const mocks = vi.hoisted(() => ({ reducedMotion: false }))

vi.mock('react-native-reanimated', () => ({
  cancelAnimation: () => {},
  useReducedMotion: () => mocks.reducedMotion,
  useSharedValue: (initial: unknown) => ({ value: initial }),
  withRepeat: (value: unknown) => value,
  withSequence: (...values: unknown[]) => values[0],
  withTiming: (value: unknown) => value,
  Easing: { bezier: () => (t: number) => t },
}))

const renderHook = (value: number | null, holding: boolean) => {
  let captured: ReturnType<typeof useHoldInvitation> | undefined
  let renderer: TestRenderer.ReactTestRenderer
  const Probe = ({ value: v, holding: h }: { value: number | null; holding: boolean }) => {
    captured = useHoldInvitation({ value: v, holding: h })
    return null
  }
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { value, holding }))
  })
  return {
    get result() {
      return captured!
    },
    rerender: (nextValue: number | null, nextHolding: boolean) => {
      act(() => {
        renderer.update(createElement(Probe, { value: nextValue, holding: nextHolding }))
      })
    },
  }
}

describe('[useHoldInvitation]', () => {
  it('Given no mood chosen, should stay invisible', () => {
    const { result } = renderHook(null, false)

    expect(result.visible).toBe(false)
  })

  it('Given a mood chosen and no hold in progress, should be visible', () => {
    const { result } = renderHook(2, false)

    expect(result.visible).toBe(true)
  })

  it('Given a hold in progress, should be invisible', () => {
    const { result } = renderHook(2, true)

    expect(result.visible).toBe(false)
  })

  it('Given a hold has completed once, should never become visible again', () => {
    const hook = renderHook(2, true)
    hook.rerender(2, false)

    expect(hook.result.visible).toBe(false)
  })
})
