import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

type ChainCalls = Record<string, unknown[]>

const mocks = vi.hoisted(() => {
  const buildChain = (calls: ChainCalls) => {
    const chain: Record<string, (...args: unknown[]) => unknown> = {}
    chain.duration = (...args) => {
      calls.duration = args
      return chain
    }
    chain.easing = (...args) => {
      calls.easing = args
      return chain
    }
    chain.delay = (...args) => {
      calls.delay = args
      return chain
    }
    chain.withInitialValues = (...args) => {
      calls.withInitialValues = args
      return chain
    }
    return chain
  }

  const fadeInCalls: ChainCalls = {}
  const fadeOutCalls: ChainCalls = {}
  const fadeInDownCalls: ChainCalls = {}
  const keyframeFrames: Array<{
    100: { transform: [{ translateY: number }]; opacity: number; easing: unknown }
  }> = []
  const keyframeDurations: unknown[] = []

  return {
    reduceMotion: false,
    fadeInCalls,
    fadeOutCalls,
    fadeInDownCalls,
    keyframeFrames,
    keyframeDurations,
    FadeIn: buildChain(fadeInCalls),
    FadeOut: buildChain(fadeOutCalls),
    FadeInDown: buildChain(fadeInDownCalls),
  }
})

const resetCalls = (calls: ChainCalls) => {
  for (const key of Object.keys(calls)) delete calls[key]
}

const { fadeInCalls, fadeOutCalls, fadeInDownCalls, keyframeFrames, keyframeDurations } = mocks

vi.mock('react-native-reanimated', () => {
  class Keyframe {
    frames: unknown
    constructor(frames: unknown) {
      this.frames = frames
      mocks.keyframeFrames.push(frames as (typeof mocks.keyframeFrames)[number])
    }
    duration(value: unknown) {
      mocks.keyframeDurations.push(value)
      return this
    }
  }
  return {
    Keyframe,
    FadeIn: mocks.FadeIn,
    FadeOut: mocks.FadeOut,
    FadeInDown: mocks.FadeInDown,
  }
})

vi.mock('@tides/styleguide', () => ({
  duration: { normal: 180, gentle: 220 },
  easing: { exit: 'exit-curve', silk: 'silk-curve', gentle: 'gentle-curve' },
  revealTranslateY: 6,
}))

vi.mock('./use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

import { useDriftTransition } from './use-drift-transition'

const renderTransition = () => {
  let captured: ReturnType<typeof useDriftTransition> | undefined
  const Probe = () => {
    captured = useDriftTransition()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured!
}

beforeEach(() => {
  resetCalls(fadeInCalls)
  resetCalls(fadeOutCalls)
  resetCalls(fadeInDownCalls)
  mocks.reduceMotion = false
})

describe('[useDriftTransition] the exit keyframe — built once, at module load', () => {
  it('should sink to the shared content-rise distance, positive, not the old dropdown-style negative arrival', () => {
    expect(keyframeFrames[0]?.[100].transform[0]?.translateY).toBe(6)
  })

  it('should fade to zero opacity on the exit curve', () => {
    expect(keyframeFrames[0]?.[100].opacity).toBe(0)
    expect(keyframeFrames[0]?.[100].easing).toBe('exit-curve')
  })

  it('should run for duration.normal (180) — matched to the entering delay, not duration.gentle', () => {
    expect(keyframeDurations[0]).toBe(180)
  })
})

describe('[useDriftTransition] full motion', () => {
  it('Given reduced motion is off, entering should rise from +revealTranslateY after an explicit duration.normal delay', () => {
    renderTransition()

    expect(fadeInDownCalls.duration).toEqual([220])
    expect(fadeInDownCalls.easing).toEqual(['silk-curve'])
    expect(fadeInDownCalls.delay).toEqual([180])
    expect(fadeInDownCalls.withInitialValues).toEqual([{ opacity: 0, transform: [{ translateY: 6 }] }])
    expect(fadeInCalls.duration).toBeUndefined()
  })

  it('Given reduced motion is off, exiting should be the shared driftOutKeyframe', () => {
    const { exiting } = renderTransition()

    // Reanimated's real Keyframe type has no public `frames` field; the mock class does.
    expect((exiting as unknown as { frames: unknown }).frames).toBe(keyframeFrames[0])
  })
})

describe('[useDriftTransition] reduced motion — one rule, everywhere', () => {
  it('should enter with opacity only: duration.normal, easing.gentle, no delay, no translate', () => {
    mocks.reduceMotion = true
    renderTransition()

    expect(fadeInCalls.duration).toEqual([180])
    expect(fadeInCalls.easing).toEqual(['gentle-curve'])
    expect(fadeInCalls.delay).toBeUndefined()
    expect(fadeInCalls.withInitialValues).toBeUndefined()
    expect(fadeInDownCalls.duration).toBeUndefined()
  })

  it('should exit with opacity only: duration.normal, easing.gentle', () => {
    mocks.reduceMotion = true
    renderTransition()

    expect(fadeOutCalls.duration).toEqual([180])
    expect(fadeOutCalls.easing).toEqual(['gentle-curve'])
  })
})
