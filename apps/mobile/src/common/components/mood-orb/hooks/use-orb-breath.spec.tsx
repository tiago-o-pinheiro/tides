import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  reducedMotion: false,
  awake: true,
  cancelAnimation: vi.fn(),
  resumableBreathLoop: vi.fn((options: { to: number }) => options.to),
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { inOut: (curve: unknown) => curve, sin: 'sin', bezier: () => (progress: number) => progress },
  cancelAnimation: mocks.cancelAnimation,
  interpolate: (value: number, _input: number[], [from, to]: number[]) => from! + value * (to! - from!),
  useAnimatedStyle: (worklet: () => unknown) => worklet(),
  useReducedMotion: () => mocks.reducedMotion,
  useSharedValue: (value: number) => ({ value }),
}))

vi.mock('../../ambient-motion', () => ({ useAmbientMotion: () => mocks.awake }))
vi.mock('../../../hooks/resumable-breath-loop', () => ({
  resumableBreathLoop: mocks.resumableBreathLoop,
}))

import { GLOW_OPACITY_STATIC, useOrbBreath } from './use-orb-breath'

type Styles = ReturnType<typeof useOrbBreath>

const renderBreath = (options: Parameters<typeof useOrbBreath>[0]) => {
  let styles: Styles | undefined
  const Probe = () => {
    styles = useOrbBreath(options)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return styles!
}

describe('[useOrbBreath]', () => {
  beforeEach(() => {
    mocks.reducedMotion = false
    mocks.awake = true
    mocks.cancelAnimation.mockClear()
    mocks.resumableBreathLoop.mockClear()
  })

  it('Given reduced motion, should pin glow opacity and disc scale and start no loop', () => {
    mocks.reducedMotion = true
    const { discStyle, glowStyle } = renderBreath({ isSleeping: false, glowing: true, glowProgress: { value: 1 } })
    expect(glowStyle).toEqual({ opacity: GLOW_OPACITY_STATIC })
    expect(discStyle).toEqual({ transform: [{ scale: 1 }] })
    expect(mocks.resumableBreathLoop).not.toHaveBeenCalled()
  })

  it('Given motion allowed, should run one loop that scales the disc up to 1.02', () => {
    const { discStyle } = renderBreath({ isSleeping: false, glowing: false, glowProgress: { value: 0 } })
    expect(mocks.resumableBreathLoop).toHaveBeenCalledTimes(1)
    expect(discStyle).toEqual({ transform: [{ scale: 1 }] })
  })

  it('Given a held orb, should boost the glow and bloom it', () => {
    const { glowStyle } = renderBreath({ isSleeping: false, glowing: true, glowProgress: { value: 1 } })
    expect(glowStyle).toEqual({ opacity: 0.55 + 0.4, transform: [{ scale: 1.16 }] })
  })

  it('Given a sleeping orb, should breathe the quieter glow range', () => {
    const { glowStyle } = renderBreath({ isSleeping: true, glowing: false, glowProgress: { value: 0 } })
    expect(glowStyle).toEqual({ opacity: 0.4, transform: [{ scale: 1 }] })
  })
})
