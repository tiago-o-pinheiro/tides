import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useConsentSwapFade } from './use-consent-swap-fade'

const mocks = vi.hoisted(() => ({ reduceMotion: false }))

type Driven = { value: number }

vi.mock('../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

vi.mock('react-native-reanimated', () => ({
  useAnimatedStyle: (fn: () => unknown) => fn(),
  useSharedValue: (initial: number) => {
    const ref = useRef<Driven | null>(null)
    if (!ref.current) ref.current = { value: initial }
    return ref.current
  },
  withTiming: (toValue: number) => toValue,
  Easing: { bezier: () => (t: number) => t },
}))

const renderSwapFade = (active: boolean) => {
  let captured: ReturnType<typeof useConsentSwapFade> | undefined
  const Probe = ({ active: activeProp }: { active: boolean }) => {
    captured = useConsentSwapFade(activeProp)
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { active }))
  })
  return {
    get result() {
      return captured!
    },
    rerender: (next: boolean) => {
      act(() => {
        renderer.update(createElement(Probe, { active: next }))
      })
    },
  }
}

describe('[useConsentSwapFade]', () => {
  beforeEach(() => {
    mocks.reduceMotion = false
  })

  it('Given the swapped region is active from mount, should render already at full opacity', () => {
    const hook = renderSwapFade(true)
    expect(hook.result.opacity).toBe(1)
  })

  it('Given the region is inactive, should render at zero opacity', () => {
    const hook = renderSwapFade(false)
    expect(hook.result.opacity).toBe(0)
  })

  it('Given the region flips active after mount, should animate in toward full opacity', () => {
    const hook = renderSwapFade(false)
    hook.rerender(true)
    hook.rerender(true)
    expect(hook.result.opacity).toBe(1)
  })
})
