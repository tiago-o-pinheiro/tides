import { describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  reduceMotion: false,
  resumableBreathLoop: vi.fn(() => 0.5),
}))

vi.mock('react-native-reanimated', () => {
  type Driven = { value: number }
  return {
    Easing: { bezier: () => (t: number) => t, inOut: (fn: unknown) => fn, sin: (t: number) => t },
    cancelAnimation: vi.fn(),
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useSharedValue: (initial: number) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
  }
})

vi.mock('../../../animation/resumable-breath-loop', () => ({
  resumableBreathLoop: mocks.resumableBreathLoop,
}))

vi.mock('../../../hooks/use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

import { useSwitchSavingBreath } from './use-switch-saving-breath'

const renderBreath = (saving: boolean, awake = true) => {
  let captured: ReturnType<typeof useSwitchSavingBreath> | undefined
  const Probe = () => {
    captured = useSwitchSavingBreath(saving, awake)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured!
}

describe('[useSwitchSavingBreath]', () => {
  it('Given not saving, should rest at full opacity and scale 1', () => {
    const style = renderBreath(false) as { opacity: number; transform: { scale: number }[] }
    expect(style.opacity).toBe(1)
    expect(style.transform[0]?.scale).toBe(1)
  })

  it('Given saving, should start the resumable breath loop at 1400ms', () => {
    mocks.resumableBreathLoop.mockClear()
    renderBreath(true)
    expect(mocks.resumableBreathLoop).toHaveBeenCalledWith(
      expect.objectContaining({ from: 0, to: 1, duration: 1400 }),
    )
  })

  it('Given reduced motion, should not loop even while saving', () => {
    mocks.reduceMotion = true
    mocks.resumableBreathLoop.mockClear()
    const style = renderBreath(true) as { opacity: number; transform: { scale: number }[] }
    expect(mocks.resumableBreathLoop).not.toHaveBeenCalled()
    expect(style.opacity).toBe(1)
    expect(style.transform[0]?.scale).toBe(1)
    mocks.reduceMotion = false
  })

  it('Given a covered host surface, should pause the saving breath', () => {
    mocks.resumableBreathLoop.mockClear()
    renderBreath(true, false)
    expect(mocks.resumableBreathLoop).not.toHaveBeenCalled()
  })
})
