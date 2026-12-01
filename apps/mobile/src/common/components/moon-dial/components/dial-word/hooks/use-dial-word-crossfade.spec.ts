import { describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useDialWordCrossfade } from './use-dial-word-crossfade'

const mocks = vi.hoisted(() => ({ reducedMotion: false }))

vi.mock('react-native-reanimated', () => ({
  useReducedMotion: () => mocks.reducedMotion,
  useSharedValue: (initial: unknown) => useRef({ value: initial }).current,
  useAnimatedStyle: (factory: () => { opacity: number; transform: unknown }) => ({
    get opacity() {
      return factory().opacity
    },
    get transform() {
      return factory().transform
    },
  }),
  withTiming: (value: unknown) => value,
}))

vi.mock('@tides/styleguide', () => ({
  duration: { gentle: 320 },
  easing: { gentle: (t: number) => t },
}))

const renderHook = (word: string, holding: boolean) => {
  let captured: ReturnType<typeof useDialWordCrossfade> | undefined
  let renderer: TestRenderer.ReactTestRenderer
  const Probe = ({ word: w, holding: h }: { word: string; holding: boolean }) => {
    captured = useDialWordCrossfade(w, h)
    return null
  }
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { word, holding }))
  })
  return {
    get result() {
      return captured!
    },
    rerender: (nextWord: string, nextHolding: boolean) => {
      act(() => {
        renderer.update(createElement(Probe, { word: nextWord, holding: nextHolding }))
      })
    },
  }
}

describe('[useDialWordCrossfade]', () => {
  it('Given the word prop changes, should commit the new word on the same render pass with no extra flush', () => {
    const hook = renderHook('steady', false)
    expect(hook.result.renderedWord).toBe('steady')

    hook.rerender('clear', false)

    expect(hook.result.renderedWord).toBe('clear')
  })

  it('Given reduced motion is on, should snap to full opacity with no rise', () => {
    mocks.reducedMotion = true
    const hook = renderHook('steady', false)
    hook.rerender('clear', false)

    expect(hook.result.wordStyle.opacity).toBe(1)
    expect(hook.result.wordStyle.transform).toEqual([{ translateY: 0 }])
    mocks.reducedMotion = false
  })

  it('Given the dial is holding, should snap to full opacity with no dip', () => {
    const hook = renderHook('steady', true)
    hook.rerender('clear', true)

    expect(hook.result.renderedWord).toBe('clear')
    expect(hook.result.wordStyle.opacity).toBe(1)
    expect(hook.result.wordStyle.transform).toEqual([{ translateY: 0 }])
  })
})
