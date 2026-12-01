import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  reduceMotion: false,
  timings: [] as Array<{ toValue: number; config: { duration: number; easing: unknown } }>,
  finish: null as null | ((finished: boolean) => void),
  renderedStage: null as string | null,
  stageWhenTimingStarted: null as string | null,
}))

vi.mock('react-native-reanimated', () => {
  return {
    runOnJS:
      <Args extends unknown[]>(fn: (...args: Args) => void) =>
      (...args: Args) =>
        fn(...args),
    useSharedValue: (initial: number) => {
      const ref = useRef<{ value: number } | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
    withTiming: (toValue: number, config: { duration: number; easing: unknown }, finish?: (finished: boolean) => void) => {
      mocks.timings.push({ toValue, config })
      mocks.finish = finish ?? null
      mocks.stageWhenTimingStarted = mocks.renderedStage
      return toValue
    },
  }
})

vi.mock('@tides/styleguide', () => ({
  duration: { unfold: 260 },
  easing: { silk: 'silk-curve' },
}))

vi.mock('../../../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

import { useWordsUnfold } from './use-words-unfold'

const renderUnfold = () => {
  let captured!: ReturnType<typeof useWordsUnfold>
  const Probe = () => {
    captured = useWordsUnfold()
    mocks.renderedStage = captured.stage
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return {
    get result() {
      return captured
    },
  }
}

beforeEach(() => {
  mocks.reduceMotion = false
  mocks.timings = []
  mocks.finish = null
  mocks.renderedStage = null
  mocks.stageWhenTimingStarted = null
})

describe('[useWordsUnfold]', () => {
  it('Given the words folded, should rest at no progress and hand the view only the stage, the progress and the unfold', () => {
    const unfold = renderUnfold()

    expect(unfold.result.stage).toBe('folded')
    expect(unfold.result.progress.value).toBe(0)
    expect(Object.keys(unfold.result)).toEqual(['stage', 'progress', 'unfold'])
  })

  it('Given the box now carries the height itself, should not lean on a layout transition', () => {
    const source = readFileSync(new URL('./use-words-unfold.ts', import.meta.url).pathname, 'utf-8')

    expect(source).not.toContain('LinearTransition')
    expect(source).not.toContain('layout')
  })

  it('Given the unfold, should run to full progress on 260 ms silk and open only once it lands', () => {
    const unfold = renderUnfold()
    act(() => {
      unfold.result.unfold()
    })

    expect(unfold.result.stage).toBe('unfolding')
    expect(mocks.timings).toEqual([{ toValue: 1, config: { duration: 260, easing: 'silk-curve' } }])

    act(() => {
      mocks.finish?.(true)
    })

    expect(unfold.result.stage).toBe('open')
  })

  it('Given the unfold, should start the timing only once the unfolding lines are on screen, so the box and the lines leave rest together', () => {
    const unfold = renderUnfold()
    act(() => {
      unfold.result.unfold()
    })

    expect(mocks.stageWhenTimingStarted).toBe('unfolding')
  })

  it('Given an interrupted unfold, should not claim the words are open', () => {
    const unfold = renderUnfold()
    act(() => {
      unfold.result.unfold()
    })
    act(() => {
      mocks.finish?.(false)
    })

    expect(unfold.result.stage).toBe('unfolding')
  })

  it('Given reduced motion, should open at once with no timing', () => {
    mocks.reduceMotion = true
    const unfold = renderUnfold()
    act(() => {
      unfold.result.unfold()
    })

    expect(mocks.timings).toEqual([])
    expect(unfold.result.stage).toBe('open')
    expect(unfold.result.progress.value).toBe(1)
  })
})
