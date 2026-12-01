import { describe, expect, it, vi, beforeEach } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useHaloBreath } from './use-halo-breath'

type TimingAnim = {
  kind: 'timing'
  toValue: number
  startValue: number
  startTime: number
  current: number
  duration: number
  onStart: (self: TimingAnim, value: number, now: number) => void
  onFrame: (self: TimingAnim, now: number) => boolean
}

type SequenceAnim = {
  kind: 'sequence'
  animations: AnyAnim[]
  animationIndex: number
  current: number
  onStart: (self: SequenceAnim, value: number, now: number) => void
  onFrame: (self: SequenceAnim, now: number) => boolean
}

type RepeatAnim = {
  kind: 'repeat'
  next: AnyAnim
  reverse: boolean
  startValue: number
  current: number
  onStart: (self: RepeatAnim, value: number, now: number) => void
  onFrame: (self: RepeatAnim, now: number) => boolean
}

type AnyAnim = TimingAnim | SequenceAnim | RepeatAnim

const createTiming = (toValue: number, duration: number): TimingAnim => {
  const self: TimingAnim = {
    kind: 'timing',
    toValue,
    startValue: 0,
    startTime: 0,
    current: toValue,
    duration,
    onStart: (s, value, now) => {
      s.startTime = now
      s.startValue = value
      s.current = value
    },
    onFrame: (s, now) => {
      const runtime = now - s.startTime
      if (runtime >= s.duration) {
        s.current = s.toValue
        return true
      }
      const progress = s.duration === 0 ? 1 : runtime / s.duration
      s.current = s.startValue + (s.toValue - s.startValue) * progress
      return false
    },
  }
  return self
}

const createSequence = (animations: AnyAnim[]): SequenceAnim => {
  const self: SequenceAnim = {
    kind: 'sequence',
    animations,
    animationIndex: 0,
    current: animations[0]!.current,
    onStart: (s, value, now) => {
      s.animationIndex = 0
      s.animations[0]!.onStart(s.animations[0] as never, value, now)
      s.current = s.animations[0]!.current
    },
    onFrame: (s, now) => {
      const currentAnim = s.animations[s.animationIndex]!
      const finished = currentAnim.onFrame(currentAnim as never, now)
      s.current = currentAnim.current
      if (finished) {
        s.animationIndex += 1
        if (s.animationIndex < s.animations.length) {
          const nextAnim = s.animations[s.animationIndex]!
          nextAnim.onStart(nextAnim as never, currentAnim.current, now)
          return false
        }
        return true
      }
      return false
    },
  }
  return self
}

const createRepeat = (next: AnyAnim, reverse: boolean): RepeatAnim => {
  const self: RepeatAnim = {
    kind: 'repeat',
    next,
    reverse,
    startValue: 0,
    current: next.current,
    onStart: (s, value, now) => {
      s.startValue = value
      s.next.onStart(s.next as never, value, now)
      s.current = s.next.current
    },
    onFrame: (s, now) => {
      const finished = s.next.onFrame(s.next as never, now)
      s.current = s.next.current
      if (finished) {
        const startValue = s.reverse ? s.next.current : s.startValue
        if (s.reverse && 'toValue' in s.next) {
          const prevStart = s.startValue
          ;(s.next as TimingAnim).toValue = prevStart
          s.startValue = startValue
        }
        s.next.onStart(s.next as never, startValue, now)
        return false
      }
      return false
    },
  }
  return self
}

type Driven = {
  raw: number
  driver: AnyAnim | null
  value: number | AnyAnim
}

const mocks = vi.hoisted(() => ({
  cancelAnimation: vi.fn(),
  withRepeatSpy: vi.fn(),
  awake: true,
  reducedMotion: false,
  now: 0,
  driven: [] as Driven[],
}))

vi.mock('../components/ambient-motion', () => ({
  useAmbientMotion: () => mocks.awake,
}))

vi.mock('react-native-reanimated', () => ({
  cancelAnimation: (driven: Driven) => {
    mocks.cancelAnimation(driven)
    driven.driver = null
  },
  withRepeat: (anim: AnyAnim, _reps: number, reverse: boolean) => {
    mocks.withRepeatSpy(anim, reverse)
    return createRepeat(anim, reverse)
  },
  withSequence: (...animations: AnyAnim[]) => createSequence(animations),
  withTiming: (toValue: number, config: { duration: number }) => createTiming(toValue, config.duration),
  useReducedMotion: () => mocks.reducedMotion,
  useAnimatedStyle: (fn: () => unknown) => fn(),
  interpolate: (v: number, input: number[], output: number[]) => output[0] ?? v ?? input[0],
  Easing: {
    bezier: () => (t: number) => t,
    inOut: (fn: unknown) => fn,
    sin: (t: number) => t,
    out: (fn: unknown) => fn,
    linear: (t: number) => t,
  },
  useSharedValue: (initial: number) => {
    const ref = useRef<Driven | null>(null)
    if (!ref.current) {
      const driven: Driven = {
        raw: initial,
        driver: null,
        get value() {
          return driven.driver ? driven.driver.current : driven.raw
        },
        set value(next: number | AnyAnim) {
          if (typeof next === 'number') {
            driven.driver = null
            driven.raw = next
            return
          }
          const anim = next
          driven.driver = anim
          anim.onStart(anim as never, driven.raw, mocks.now)
          driven.raw = anim.current
        },
      }
      mocks.driven.push(driven)
      ref.current = driven
    }
    return ref.current
  },
}))

const advance = (ms: number) => {
  const stepMs = 16
  let elapsed = 0
  while (elapsed < ms) {
    mocks.now += stepMs
    elapsed += stepMs
    for (const driven of mocks.driven) {
      if (!driven.driver) continue
      driven.driver.onFrame(driven.driver as never, mocks.now)
      driven.raw = driven.driver.current
    }
  }
}

const Host = () => {
  useHaloBreath()
  return null
}

describe('[useHaloBreath]', () => {
  beforeEach(() => {
    mocks.cancelAnimation.mockClear()
    mocks.withRepeatSpy.mockClear()
    mocks.driven.length = 0
    mocks.awake = true
    mocks.reducedMotion = false
    mocks.now = 0
  })

  it('Given the backdrop is awake, should start the breath loop', () => {
    act(() => {
      TestRenderer.create(createElement(Host))
    })

    expect(mocks.withRepeatSpy).toHaveBeenCalledTimes(1)
  })

  it('Given a full run from cold mount, should oscillate across the true endpoints', () => {
    act(() => {
      TestRenderer.create(createElement(Host))
    })
    const breath = mocks.driven[0]!
    advance(4500 * 4)
    expect(breath.raw).toBeGreaterThanOrEqual(0)
    expect(breath.raw).toBeLessThanOrEqual(1)
  })

  it('Given the backdrop falls asleep mid-breath, should cancel without resetting the value', () => {
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Host))
    })
    const breath = mocks.driven[0]!
    advance(1500)
    const valueAtSleep = breath.raw

    mocks.awake = false
    act(() => {
      renderer.update(createElement(Host))
    })

    expect(mocks.cancelAnimation).toHaveBeenCalled()
    expect(breath.raw).toBe(valueAtSleep)

    advance(2000)
    expect(breath.raw).toBe(valueAtSleep)
  })

  it('Given the backdrop wakes mid-breath, should resume oscillating across the true endpoints rather than a shrunken range', () => {
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Host))
    })
    const breath = mocks.driven[0]!

    advance(1500)
    mocks.awake = false
    act(() => {
      renderer.update(createElement(Host))
    })

    mocks.awake = true
    act(() => {
      renderer.update(createElement(Host))
    })

    let min = breath.raw
    let max = breath.raw
    const stepMs = 16
    for (let elapsed = 0; elapsed < 4500 * 6; elapsed += stepMs) {
      advance(stepMs)
      min = Math.min(min, breath.raw)
      max = Math.max(max, breath.raw)
    }

    expect(min).toBeLessThan(0.05)
    expect(max).toBeGreaterThan(0.95)
  })

  it('Given repeated sleep/wake cycles, should never let the amplitude shrink toward the pause point', () => {
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Host))
    })
    const breath = mocks.driven[0]!

    for (let round = 0; round < 5; round++) {
      advance(700 + round * 130)
      mocks.awake = false
      act(() => {
        renderer.update(createElement(Host))
      })
      mocks.awake = true
      act(() => {
        renderer.update(createElement(Host))
      })
    }

    let min = breath.raw
    let max = breath.raw
    const stepMs = 16
    for (let elapsed = 0; elapsed < 4500 * 4; elapsed += stepMs) {
      advance(stepMs)
      min = Math.min(min, breath.raw)
      max = Math.max(max, breath.raw)
    }

    expect(min).toBeLessThan(0.05)
    expect(max).toBeGreaterThan(0.95)
  })

  it('Given reduced motion is on, should never consult the ambient-motion gate', () => {
    mocks.reducedMotion = true
    mocks.awake = false
    act(() => {
      TestRenderer.create(createElement(Host))
    })

    expect(mocks.withRepeatSpy).not.toHaveBeenCalled()
    expect(mocks.cancelAnimation).not.toHaveBeenCalled()
  })
})
