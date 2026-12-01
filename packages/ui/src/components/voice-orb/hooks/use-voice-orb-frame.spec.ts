import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { voiceMotion } from '@tides/styleguide'

type FrameInfo = { timeSincePreviousFrame: number | null }

const mocks = vi.hoisted(() => {
  const state = {
    frame: null as ((info: { timeSincePreviousFrame: number | null }) => void) | null,
    setActive: [] as boolean[],
    handle: { setActive: (_active: boolean) => {} },
  }
  state.handle = { setActive: (active: boolean) => void state.setActive.push(active) }
  return state
})

vi.mock('react-native-reanimated', async () => {
  const { useRef } = await import('react')
  return {
    useSharedValue: (initial: number) => useRef({ value: initial }).current,
    Easing: { bezier: () => () => 0 },
    useFrameCallback: (callback: (info: FrameInfo) => void) => {
      mocks.frame = callback
      return mocks.handle
    },
  }
})

import { useVoiceOrbFrame, type VoiceOrbPhase } from './use-voice-orb-frame'

const STEP_MS = 10

const mount = (phase: VoiceOrbPhase, reduceMotion = false) => {
  const level = { value: 0 }
  const latest: { current: ReturnType<typeof useVoiceOrbFrame> | null } = { current: null }
  const Probe = (props: { phase: VoiceOrbPhase }) => {
    latest.current = useVoiceOrbFrame({ phase: props.phase, level: level as never, reduceMotion })
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { phase }))
  })
  const run = (ms: number) => {
    for (let elapsed = 0; elapsed < ms; elapsed += STEP_MS) mocks.frame?.({ timeSincePreviousFrame: STEP_MS })
  }
  return {
    level,
    run,
    smoothed: () => latest.current?.smoothed.value ?? Number.NaN,
    cycles: () => latest.current?.cycles.value ?? Number.NaN,
    setPhase: (next: VoiceOrbPhase) => act(() => renderer.update(createElement(Probe, { phase: next }))),
  }
}

const speechTarget = (raw: number): number =>
  Math.pow((raw - voiceMotion.gate) / (1 - voiceMotion.gate), voiceMotion.gamma)

describe('[useVoiceOrbFrame]', () => {
  beforeEach(() => {
    mocks.frame = null
    mocks.setActive.length = 0
  })

  it('Given listening in silence, should hold the breath floor instead of going still', () => {
    const orb = mount('listening')
    orb.run(1500)

    expect(orb.smoothed()).toBeGreaterThan(voiceMotion.breathBase - voiceMotion.breathDepth - 0.01)
    expect(orb.smoothed()).toBeLessThan(voiceMotion.breathBase + voiceMotion.breathDepth + 0.01)
  })

  it('Given the orb idle, should stay at zero', () => {
    const orb = mount('idle')
    orb.run(1000)

    expect(orb.smoothed()).toBe(0)
  })

  it('Given a voice arriving, should rise with the 60 ms attack', () => {
    const orb = mount('listening')
    orb.run(500)
    const before = orb.smoothed()
    orb.level.value = 0.8
    orb.run(voiceMotion.riseTau)

    const target = speechTarget(0.8)
    const oneTau = before + (target - before) * (1 - Math.exp(-1))
    expect(orb.smoothed()).toBeGreaterThan(oneTau - 0.03)
    expect(orb.smoothed()).toBeLessThan(oneTau + 0.03)
  })

  it('Given a pause after speech, should fall with the 220 ms release toward the breath', () => {
    const orb = mount('listening')
    orb.level.value = 0.8
    orb.run(1000)
    const peak = orb.smoothed()
    orb.level.value = 0
    orb.run(voiceMotion.fallTau)

    const floor = voiceMotion.breathBase
    const oneTau = floor + (peak - floor) * Math.exp(-1)
    expect(orb.smoothed()).toBeGreaterThan(oneTau - 0.04)
    expect(orb.smoothed()).toBeLessThan(oneTau + 0.04)
  })

  it('Given a pause that lasts, should be back on the breath within half a second', () => {
    const orb = mount('listening')
    orb.level.value = 0.8
    orb.run(1000)
    orb.level.value = 0
    orb.run(500)

    expect(orb.smoothed()).toBeLessThan(voiceMotion.breathBase + voiceMotion.breathDepth + 0.1)
  })

  it('Given the orb leaving listening, should settle to zero and let the frame loop rest', () => {
    vi.useFakeTimers()
    const orb = mount('listening')
    orb.level.value = 0.8
    orb.run(600)
    orb.setPhase('writing')
    orb.run(voiceMotion.silenceHold + voiceMotion.settle + 200)

    expect(orb.smoothed()).toBe(0)
    orb.setPhase('idle')
    vi.advanceTimersByTime(voiceMotion.silenceHold + voiceMotion.settle + 200)
    expect(mocks.setActive.at(-1)).toBe(false)
    vi.useRealTimers()
  })

  it('Given a voice, should advance the line travel faster than at the breath', () => {
    const orb = mount('listening')
    orb.run(1000)
    const atBreath = orb.cycles()
    orb.level.value = 0.8
    orb.run(1000)

    expect(orb.cycles() - atBreath).toBeGreaterThan(atBreath)
  })

  describe('with Reduce Motion', () => {
    it('Given listening in silence, should light to the fixed reduced floor with no travel', () => {
      const orb = mount('listening', true)
      orb.run(3000)

      expect(orb.smoothed()).toBeCloseTo(voiceMotion.reducedFloor, 1)
      expect(orb.cycles()).toBe(0)
    })

    it('Given a voice, should answer with the slower 160 ms attack and still not travel', () => {
      const orb = mount('listening', true)
      orb.run(3000)
      const before = orb.smoothed()
      orb.level.value = 0.8
      orb.run(voiceMotion.reducedRiseTau)

      const oneTau = before + (speechTarget(0.8) - before) * (1 - Math.exp(-1))
      expect(orb.smoothed()).toBeGreaterThan(oneTau - 0.03)
      expect(orb.smoothed()).toBeLessThan(oneTau + 0.03)
      expect(orb.cycles()).toBe(0)
    })

    it('Given a pause, should fade with the slower 600 ms release', () => {
      const orb = mount('listening', true)
      orb.level.value = 0.8
      orb.run(2000)
      const peak = orb.smoothed()
      orb.level.value = 0
      orb.run(voiceMotion.reducedFallTau)

      const oneTau = voiceMotion.reducedFloor + (peak - voiceMotion.reducedFloor) * Math.exp(-1)
      expect(orb.smoothed()).toBeGreaterThan(oneTau - 0.04)
      expect(orb.smoothed()).toBeLessThan(oneTau + 0.04)
    })
  })
})
