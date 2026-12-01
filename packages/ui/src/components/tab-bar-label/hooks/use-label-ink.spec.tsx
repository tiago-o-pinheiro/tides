import { describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { duration } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  reduceMotion: { current: false },
  withTiming: vi.fn((value: number, _config?: unknown) => value),
}))

vi.mock('react-native-reanimated', () => ({
  ReduceMotion: { Never: 'never' },
  useAnimatedStyle: (worklet: () => unknown) => worklet(),
  useSharedValue: (value: number) => useRef({ value }).current,
  withTiming: mocks.withTiming,
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('../../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => mocks.reduceMotion.current }))

import { useLabelInk } from './use-label-ink'

const Probe = ({ active }: { active: boolean }) => {
  useLabelInk(active)
  return null
}

const lastConfig = (): { duration: number; reduceMotion: string } =>
  mocks.withTiming.mock.calls.at(-1)![1] as never

describe('[useLabelInk]', () => {
  it('Given reduced motion, should still cross-fade the ink over 120ms instead of the system hard swap', () => {
    mocks.reduceMotion.current = true
    act(() => { TestRenderer.create(createElement(Probe, { active: true })) })

    expect(lastConfig()).toMatchObject({ duration: duration.fast, reduceMotion: 'never' })
  })

  it('Given motion is allowed, should fade over the 140ms ink duration and never defer to the system setting', () => {
    mocks.reduceMotion.current = false
    act(() => { TestRenderer.create(createElement(Probe, { active: true })) })

    expect(lastConfig()).toMatchObject({ duration: duration.tabLabelInk, reduceMotion: 'never' })
  })
})
