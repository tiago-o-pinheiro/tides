import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

type Timing = { toValue: number; config: { duration: number; easing: unknown }; finish?: (finished: boolean) => void }

const mocks = vi.hoisted(() => ({
  reduceMotion: false,
  timings: [] as Timing[],
}))

vi.mock('react-native-reanimated', () => ({
  runOnJS:
    <Args extends unknown[]>(fn: (...args: Args) => void) =>
    (...args: Args) =>
      fn(...args),
  useAnimatedStyle: (factory: () => Record<string, unknown>) =>
    new Proxy(factory(), { get: (_target, prop: string) => factory()[prop] }),
  useSharedValue: (initial: number) => {
    const ref = useRef<{ value: number } | null>(null)
    if (!ref.current) ref.current = { value: initial }
    return ref.current
  },
  withTiming: (toValue: number, config: Timing['config'], finish?: (finished: boolean) => void) => {
    mocks.timings.push({ toValue, config, ...(finish ? { finish } : {}) })
    return toValue
  },
}))

vi.mock('@tides/styleguide', () => ({
  duration: { slow: 260, background: 320 },
  easing: { gentle: 'gentle-curve' },
  revealTranslateY: 6,
}))

vi.mock('../../../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

import { useSlipArrival } from './use-slip-arrival'

type State = { kind: 'reading'; text: string } | { kind: 'waiting' } | { kind: 'support' }

const WORDLESS: State = { kind: 'reading', text: 'wordless' }
const NEW_READING: State = { kind: 'reading', text: 'for her words' }
const WAITING: State = { kind: 'waiting' }

const renderSlip = (initial: State) => {
  let captured!: ReturnType<typeof useSlipArrival<State>>
  const Probe = ({ state }: { state: State }) => {
    captured = useSlipArrival(state)
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { state: initial }))
  })
  return {
    get result() {
      return captured
    },
    get style() {
      return captured.contentStyle as unknown as { opacity: number; transform: [{ translateY: number }] }
    },
    show: (state: State) => {
      act(() => {
        renderer.update(createElement(Probe, { state }))
      })
    },
  }
}

const takeLeave = () => {
  const leave = mocks.timings.find((timing) => timing.finish)
  return () => {
    act(() => {
      leave?.finish?.(true)
    })
  }
}

beforeEach(() => {
  mocks.reduceMotion = false
  mocks.timings = []
})

describe('[useSlipArrival]', () => {
  it('Given a page that opens with the reading already there, should show it still', () => {
    const slip = renderSlip(WORDLESS)

    expect(mocks.timings).toEqual([])
    expect(slip.style.opacity).toBe(1)
    expect(slip.style.transform[0].translateY).toBe(0)
    expect(slip.result.arrival).toBe(0)
  })

  it('Given a page that opens waiting, should show the waiting line still', () => {
    const slip = renderSlip(WAITING)

    expect(mocks.timings).toEqual([])
    expect(slip.result.shown).toBe(WAITING)
  })

  it('Given the reading arrives while the page is open, should rise six points and fade in over 260 ms on the gentle curve', () => {
    const slip = renderSlip(WAITING)
    slip.show(NEW_READING)

    expect(slip.result.shown).toBe(NEW_READING)
    expect(slip.result.arrival).toBe(1)
    expect(mocks.timings).toEqual([
      { toValue: 1, config: { duration: 260, easing: 'gentle-curve' } },
      { toValue: 0, config: { duration: 260, easing: 'gentle-curve' } },
    ])
  })

  it('Given reduced motion, should fade the reading in without moving it', () => {
    mocks.reduceMotion = true
    const slip = renderSlip(WAITING)
    slip.show(NEW_READING)

    expect(mocks.timings).toEqual([{ toValue: 1, config: { duration: 260, easing: 'gentle-curve' } }])
    expect(slip.style.transform[0].translateY).toBe(0)
  })

  it('Given the wordless reading is dropped in view, should let it fade out in place over 320 ms before the wait line enters', () => {
    const slip = renderSlip(WORDLESS)
    slip.show(WAITING)

    expect(mocks.timings).toEqual([
      expect.objectContaining({ toValue: 0, config: { duration: 320, easing: 'gentle-curve' } }),
    ])
    expect(slip.result.shown).toBe(WORDLESS)
    expect(slip.style.transform[0].translateY).toBe(0)

    const finishLeave = takeLeave()
    mocks.timings = []
    finishLeave()

    expect(slip.result.shown).toBe(WAITING)
    expect(mocks.timings).toEqual([
      { toValue: 1, config: { duration: 260, easing: 'gentle-curve' } },
      { toValue: 0, config: { duration: 260, easing: 'gentle-curve' } },
    ])
  })

  it('Given the new reading lands while the wordless one is still leaving, should never show two states and enter the newest', () => {
    const slip = renderSlip(WORDLESS)
    slip.show(WAITING)
    slip.show(NEW_READING)

    expect(slip.result.shown).toBe(WORDLESS)

    takeLeave()()

    expect(slip.result.shown).toBe(NEW_READING)
    expect(slip.result.arrival).toBe(1)
  })

  it('Given the same state refreshed in place, should not animate', () => {
    const slip = renderSlip(WORDLESS)
    slip.show({ kind: 'reading', text: 'wordless' })

    expect(mocks.timings).toEqual([])
    expect(slip.result.shown).toEqual(WORDLESS)
  })
})
