import { describe, expect, it, vi, beforeEach } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useBeadInvitation, type BeadInvitation } from './use-bead-invitation'

type AnimCallback = (finished?: boolean) => void

type TimingAnim = {
  kind: 'timing'
  toValue: number
  startValue: number
  startTime: number
  current: number
  duration: number
  callback: AnimCallback | undefined
  onStart: (self: TimingAnim, value: number, now: number) => void
  onFrame: (self: TimingAnim, now: number) => boolean
}

type RepeatAnim = {
  kind: 'repeat'
  next: AnyAnim
  reverse: boolean
  startValue: number
  current: number
  callback: AnimCallback | undefined
  onStart: (self: RepeatAnim, value: number, now: number) => void
  onFrame: (self: RepeatAnim, now: number) => boolean
}

type AnyAnim = TimingAnim | RepeatAnim

const createTiming = (toValue: number, duration: number, callback?: AnimCallback): TimingAnim => ({
  kind: 'timing',
  toValue,
  startValue: 0,
  startTime: 0,
  current: toValue,
  duration,
  callback,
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
})

const createRepeat = (next: AnyAnim, reverse: boolean): RepeatAnim => {
  const self: RepeatAnim = {
    kind: 'repeat',
    next,
    reverse,
    startValue: 0,
    current: next.current,
    callback: undefined,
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
  withTimingSpy: vi.fn(),
  reduceMotion: false,
  awake: true,
  now: 0,
  driven: [] as Driven[],
}))

vi.mock('../../../../../hooks/use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

vi.mock('../../../../ambient-motion', () => ({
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
  withTiming: (toValue: number, config: { duration: number }, callback?: AnimCallback) => {
    mocks.withTimingSpy(toValue, config, callback)
    return createTiming(toValue, config.duration, callback)
  },
  Easing: { linear: (t: number) => t },
  useSharedValue: <T,>(initial: T) => {
    const ref = useRef<Driven | null>(null)
    if (typeof initial === 'boolean') {
      const boolRef = useRef({ value: initial })
      return boolRef.current
    }
    if (!ref.current) {
      const driven: Driven = {
        raw: initial as unknown as number,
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
      const driver = driven.driver
      if (!driver) continue
      const finished = driver.onFrame(driver as never, mocks.now)
      driven.raw = driver.current
      if (finished) {
        driver.callback?.(true)
      }
    }
  }
}

type HostProps = {
  dragging: boolean
  holding: boolean
  value: number | null
  onResult: (result: BeadInvitation) => void
}

const Host = ({ dragging, holding, value, onResult }: HostProps) => {
  const result = useBeadInvitation({ dragging, holding, value })
  onResult(result)
  return null
}

const baseProps = (onResult: (result: BeadInvitation) => void): HostProps => ({
  dragging: false,
  holding: false,
  value: null,
  onResult,
})

const INVITATION_PERIOD_MS = 3600

describe('[useBeadInvitation]', () => {
  beforeEach(() => {
    mocks.cancelAnimation.mockClear()
    mocks.withRepeatSpy.mockClear()
    mocks.withTimingSpy.mockClear()
    mocks.driven.length = 0
    mocks.reduceMotion = false
    mocks.awake = true
    mocks.now = 0
  })

  it('Given the backdrop is awake and nothing chosen yet, should start the phase ramp at full period toward 1', () => {
    let result: BeadInvitation
    act(() => {
      TestRenderer.create(createElement(Host, baseProps((r) => { result = r })))
    })

    expect(mocks.withTimingSpy).toHaveBeenCalledTimes(1)
    expect(mocks.withTimingSpy.mock.calls[0]![0]).toBe(1)
    expect(mocks.withTimingSpy.mock.calls[0]![1]).toEqual({ duration: INVITATION_PERIOD_MS, easing: expect.anything() })
    expect(result!.invited.value).toBe(true)
  })

  it('Given the backdrop falls asleep mid-phase, should cancel without resetting the value', () => {
    let result: BeadInvitation
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Host, baseProps((r) => { result = r })))
    })
    advance(1400)
    const valueAtSleep = result!.phase.value

    mocks.awake = false
    act(() => {
      renderer.update(createElement(Host, baseProps((r) => { result = r })))
    })

    expect(mocks.cancelAnimation).toHaveBeenCalled()
    expect(result!.phase.value).toBe(valueAtSleep)

    advance(1000)
    expect(result!.phase.value).toBe(valueAtSleep)
  })

  it('Given the backdrop wakes mid-phase, should finish the interrupted ramp then resume a full sawtooth reaching every bead centre', () => {
    let result: BeadInvitation
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Host, baseProps((r) => { result = r })))
    })

    advance(1400)
    const valueAtSleep = result!.phase.value
    mocks.awake = false
    act(() => {
      renderer.update(createElement(Host, baseProps((r) => { result = r })))
    })

    mocks.awake = true
    act(() => {
      renderer.update(createElement(Host, baseProps((r) => { result = r })))
    })

    const stepMs = 16
    advance(stepMs)
    const valueOneFrameAfterWake = result!.phase.value

    // A hard reset (phase.value = 0 on wake) would land this frame near 0,
    // far below valueAtSleep, instead of continuing the interrupted ramp.
    expect(valueOneFrameAfterWake).toBeGreaterThan(valueAtSleep - 0.001)
    expect(valueOneFrameAfterWake - valueAtSleep).toBeLessThan(0.02)

    let min = valueOneFrameAfterWake
    for (let elapsed = stepMs; elapsed < INVITATION_PERIOD_MS * 3; elapsed += stepMs) {
      advance(stepMs)
      min = Math.min(min, result!.phase.value)
    }

    expect(min).toBeLessThan(0.05)
  })

  it('Given the user has already chosen a mood, waking the backdrop should not resurrect the phase loop', () => {
    let result: BeadInvitation
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Host, baseProps((r) => { result = r })))
    })

    act(() => {
      renderer.update(
        createElement(Host, {
          dragging: false,
          holding: false,
          value: 2,
          onResult: (r) => { result = r },
        }),
      )
    })
    expect(result!.invited.value).toBe(false)
    expect(mocks.cancelAnimation).toHaveBeenCalled()

    mocks.withTimingSpy.mockClear()
    mocks.awake = false
    act(() => {
      renderer.update(
        createElement(Host, {
          dragging: false,
          holding: false,
          value: 2,
          onResult: (r) => { result = r },
        }),
      )
    })
    mocks.awake = true
    act(() => {
      renderer.update(
        createElement(Host, {
          dragging: false,
          holding: false,
          value: 2,
          onResult: (r) => { result = r },
        }),
      )
    })

    expect(mocks.withTimingSpy).not.toHaveBeenCalled()
  })
})
