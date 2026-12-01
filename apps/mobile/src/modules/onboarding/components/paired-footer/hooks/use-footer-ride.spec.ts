import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { easing } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  reduceMotion: false,
  timings: [] as { to: number; duration: number; easing: unknown }[],
}))

vi.mock('react-native-reanimated', async () => {
  const { useRef } = await vi.importActual<typeof import('react')>('react')
  return {
    Easing: { bezier: () => (progress: number) => progress },
    useSharedValue: (initial: number) => {
      const ref = useRef<{ value: number } | null>(null)
      if (ref.current === null) ref.current = { value: initial }
      return ref.current
    },
    withTiming: (to: number, config: { duration: number; easing: unknown }) => {
      mocks.timings.push({ to, duration: config.duration, easing: config.easing })
      return to
    },
  }
})

vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

import { useFooterRide } from './use-footer-ride'

const harness = (lift: number, keyboardMs: number) => {
  let ride!: { value: number }
  const Probe = (props: { lift: number; keyboardMs: number }) => {
    ride = useFooterRide(props.lift, props.keyboardMs)
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { lift, keyboardMs }))
  })
  return {
    ride: () => ride,
    move: (nextLift: number, nextMs: number) =>
      act(() => renderer.update(createElement(Probe, { lift: nextLift, keyboardMs: nextMs }))),
  }
}

beforeEach(() => {
  mocks.reduceMotion = false
  mocks.timings = []
})

describe('[useFooterRide]', () => {
  it('Given the footer first appears, should start on its seat rather than glide in from nowhere', () => {
    const footer = harness(62, 260)

    expect(footer.ride().value).toBe(62)
  })

  it('Given the keyboard rises, should glide to the lifted seat over the keyboard\'s own duration on silk', () => {
    const footer = harness(62, 260)
    mocks.timings = []

    footer.move(386, 250)

    expect(mocks.timings).toEqual([{ to: 386, duration: 250, easing: easing.silk }])
    expect(footer.ride().value).toBe(386)
  })

  it('Given the keyboard falls, should glide back to rest at the pace of the falling keyboard', () => {
    const footer = harness(386, 250)
    mocks.timings = []

    footer.move(62, 240)

    expect(mocks.timings).toEqual([{ to: 62, duration: 240, easing: easing.silk }])
  })

  it('Given reduced motion, should set the seat at once with no glide', () => {
    mocks.reduceMotion = true
    const footer = harness(62, 260)

    footer.move(386, 250)

    expect(mocks.timings).toEqual([])
    expect(footer.ride().value).toBe(386)
  })
})
