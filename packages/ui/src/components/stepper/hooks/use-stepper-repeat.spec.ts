import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { duration } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({ reduceMotion: false }))

vi.mock('expo-haptics', () => ({
  ImpactFeedbackStyle: { Light: 'light' },
  impactAsync: () => Promise.resolve(),
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('../../../hooks/use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

import { useStepperRepeat } from './use-stepper-repeat'

/**
 * The rate a changing tabular digit still reads as counting rather than noise.
 * The token must satisfy it; the token is not allowed to define it.
 */
const LEGIBLE_MIN_DELAY_MS = 90

const renderStepper = (onStep: (next: number) => void) => {
  let hook: ReturnType<typeof useStepperRepeat> | undefined
  const Probe = () => {
    hook = useStepperRepeat({ min: 0, max: 23, onStep })
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe))
  })
  return { hook: hook!, renderer: renderer! }
}

const observeRepeatDelays = (windowMs: number) => {
  const stamps: number[] = []
  let clock = 0
  const { hook, renderer } = renderStepper(() => stamps.push(clock))

  act(() => {
    hook.startHold(10, 1)
  })
  act(() => {
    for (let tick = 0; tick < windowMs; tick += 1) {
      clock += 1
      vi.advanceTimersByTime(1)
    }
  })
  act(() => {
    hook.stopHold()
  })
  renderer.unmount()

  const repeats = stamps.slice(1)
  const delays: number[] = []
  for (let index = 1; index < repeats.length; index += 1) {
    delays.push(repeats[index]! - repeats[index - 1]!)
  }
  return { firstRepeatAt: repeats[0], delays }
}

beforeEach(() => {
  mocks.reduceMotion = false
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('[useStepperRepeat]', () => {
  it('Given a press-in, should step once immediately', () => {
    const onStep = vi.fn()
    const { hook, renderer } = renderStepper(onStep)

    act(() => {
      hook.startHold(10, 1)
    })
    expect(onStep).toHaveBeenCalledTimes(1)
    expect(onStep).toHaveBeenCalledWith(11)

    act(() => {
      hook.stopHold()
    })
    renderer.unmount()
  })

  it('Given a press held past the intent delay and the first repeat delay, should have repeated at least once', () => {
    const onStep = vi.fn()
    const { hook, renderer } = renderStepper(onStep)

    act(() => {
      hook.startHold(10, 1)
    })
    const afterPressIn = onStep.mock.calls.length
    act(() => {
      vi.advanceTimersByTime(duration.holdIntent + duration.stepperRepeatStart + 1)
    })
    expect(onStep.mock.calls.length).toBeGreaterThan(afterPressIn)

    act(() => {
      hook.stopHold()
    })
    renderer.unmount()
  })

  it('Given a press held across the whole ramp, should tighten the repeat delay monotonically without ever outrunning legibility', () => {
    const { firstRepeatAt, delays } = observeRepeatDelays(
      duration.holdIntent + duration.stepperRepeatRamp * 2,
    )

    expect(firstRepeatAt).toBe(duration.holdIntent + duration.stepperRepeatStart)
    expect(delays.length).toBeGreaterThan(6)

    for (let index = 1; index < delays.length; index += 1) {
      expect(delays[index]!).toBeLessThanOrEqual(delays[index - 1]! + 1)
    }
    expect(delays[delays.length - 1]!).toBeLessThan(delays[0]!)

    expect(duration.stepperRepeatFloor).toBeGreaterThanOrEqual(LEGIBLE_MIN_DELAY_MS)
    expect(Math.min(...delays)).toBeGreaterThanOrEqual(LEGIBLE_MIN_DELAY_MS)
    expect(delays[delays.length - 1]!).toBeLessThanOrEqual(duration.stepperRepeatFloor + 1)
  })

  it('Given reduced motion, should keep repeating at the unramped opening delay rather than stopping', () => {
    mocks.reduceMotion = true
    const { firstRepeatAt, delays } = observeRepeatDelays(
      duration.holdIntent + duration.stepperRepeatRamp * 2,
    )

    expect(firstRepeatAt).toBe(duration.holdIntent + duration.stepperRepeatStart)
    expect(delays.length).toBeGreaterThan(4)
    for (const delay of delays) {
      expect(delay).toBe(duration.stepperRepeatStart)
    }
  })

  it('Given a value at the max, incrementing should wrap to min', () => {
    const onStep = vi.fn()
    const { hook, renderer } = renderStepper(onStep)

    act(() => {
      hook.startHold(23, 1)
    })
    expect(onStep).toHaveBeenCalledWith(0)

    act(() => {
      hook.stopHold()
    })
    renderer.unmount()
  })

  it('Given a value at the min, decrementing should wrap to max', () => {
    const onStep = vi.fn()
    const { hook, renderer } = renderStepper(onStep)

    act(() => {
      hook.startHold(0, -1)
    })
    expect(onStep).toHaveBeenCalledWith(23)

    act(() => {
      hook.stopHold()
    })
    renderer.unmount()
  })

  it('Given a held press that crosses the max, should keep wrapping rather than clamp', () => {
    const seen: number[] = []
    const { hook, renderer } = renderStepper((next) => seen.push(next))

    act(() => {
      hook.startHold(22, 1)
    })
    act(() => {
      vi.advanceTimersByTime(duration.holdIntent + duration.stepperRepeatStart * 4)
    })
    act(() => {
      hook.stopHold()
    })
    renderer.unmount()

    expect(seen.slice(0, 4)).toEqual([23, 0, 1, 2])
  })

  it('Given a held press that crosses the min, should keep wrapping downward', () => {
    const seen: number[] = []
    const { hook, renderer } = renderStepper((next) => seen.push(next))

    act(() => {
      hook.startHold(1, -1)
    })
    act(() => {
      vi.advanceTimersByTime(duration.holdIntent + duration.stepperRepeatStart * 4)
    })
    act(() => {
      hook.stopHold()
    })
    renderer.unmount()

    expect(seen.slice(0, 4)).toEqual([0, 23, 22, 21])
  })

  it('Given stopHold, should not repeat further', () => {
    const onStep = vi.fn()
    const { hook, renderer } = renderStepper(onStep)

    act(() => {
      hook.startHold(10, 1)
    })
    act(() => {
      hook.stopHold()
    })
    const callsAtStop = onStep.mock.calls.length
    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(onStep.mock.calls.length).toBe(callsAtStop)

    renderer.unmount()
  })
})
