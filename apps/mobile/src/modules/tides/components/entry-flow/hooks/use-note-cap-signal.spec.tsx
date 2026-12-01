import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { DREAM_TEXT_MAX_LENGTH } from '@tides/models'

const mocks = vi.hoisted(() => ({
  impact: vi.fn(async () => {}),
  shared: null as { value: unknown } | null,
}))

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impact,
  ImpactFeedbackStyle: { Light: 'light' },
}))
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
  useSharedValue: (value: number) => {
    mocks.shared ??= { value }
    return mocks.shared
  },
  useAnimatedStyle: (build: () => unknown) => build(),
  withTiming: (to: number) => to,
}))
vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))

import { useNoteCapSignal } from './use-note-cap-signal'

type Signal = ReturnType<typeof useNoteCapSignal>

const harness = (count: number) => {
  mocks.shared = null
  const onCapReach = vi.fn()
  const onCapRelease = vi.fn()
  let signal!: Signal
  const Probe = (props: { count: number }) => {
    signal = useNoteCapSignal(props.count, DREAM_TEXT_MAX_LENGTH, { onCapReach, onCapRelease })
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { count }))
  })
  return {
    current: () => signal,
    typeTo: (next: number) => act(() => renderer.update(createElement(Probe, { count: next }))),
    onCapReach,
    onCapRelease,
  }
}

beforeEach(() => {
  mocks.impact.mockClear()
})

describe('[useNoteCapSignal]', () => {
  it('Given the hook-size rule, should return no more than four values', () => {
    expect(Object.keys(harness(0).current()).length).toBeLessThanOrEqual(4)
  })

  it('Given the text reaches the limit, should tap once and tell the caller once', () => {
    const signal = harness(440)

    signal.typeTo(DREAM_TEXT_MAX_LENGTH)
    signal.typeTo(DREAM_TEXT_MAX_LENGTH - 1)
    signal.typeTo(DREAM_TEXT_MAX_LENGTH)

    expect(mocks.impact).toHaveBeenCalledTimes(1)
    expect(mocks.impact).toHaveBeenCalledWith('light')
    expect(signal.onCapReach).toHaveBeenCalledTimes(1)
  })

  it('Given the text falls back below the last tenth, should release and tap again at the next limit', () => {
    const signal = harness(DREAM_TEXT_MAX_LENGTH)

    signal.typeTo(100)
    expect(signal.onCapRelease).toHaveBeenCalledTimes(1)
    signal.typeTo(DREAM_TEXT_MAX_LENGTH)

    expect(mocks.impact).toHaveBeenCalledTimes(2)
    expect(signal.onCapReach).toHaveBeenCalledTimes(2)
  })

  it('Given the field re-armed after a blur, should tap again at the limit without leaving it', () => {
    const signal = harness(DREAM_TEXT_MAX_LENGTH)

    signal.current().arm()
    signal.typeTo(DREAM_TEXT_MAX_LENGTH - 1)
    signal.typeTo(DREAM_TEXT_MAX_LENGTH)

    expect(mocks.impact).toHaveBeenCalledTimes(2)
  })

  it('Given the last tenth of the room, should fade the mark in from nothing', () => {
    const signal = harness(0)

    expect(signal.current().animatedStyle).toEqual({ opacity: 0 })
    signal.typeTo(DREAM_TEXT_MAX_LENGTH)
    expect(mocks.shared?.value).toBeGreaterThan(0)
  })
})
