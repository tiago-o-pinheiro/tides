import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors, duration, easing } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  sharedValues: [] as { value: number }[],
  withTiming: vi.fn((value: number) => value),
  interpolateColor: vi.fn(
    (_value: number, _input: readonly number[], output: readonly string[]) => output[0],
  ),
}))

vi.mock('react-native-reanimated', () => {
  type Driven = { value: number }
  return {
    Easing: { bezier: () => (progress: number) => progress },
    useSharedValue: (initial: number) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) {
        ref.current = { value: initial }
        mocks.sharedValues.push(ref.current)
      }
      return ref.current
    },
    useAnimatedStyle: (build: () => unknown) => build(),
    withTiming: mocks.withTiming,
    interpolateColor: mocks.interpolateColor,
  }
})

import { useReadingLinkPress } from './use-reading-link-press'

const renderLinkPress = (reduceMotion: boolean) => {
  let captured: ReturnType<typeof useReadingLinkPress> | undefined
  const Probe = () => {
    captured = useReadingLinkPress(reduceMotion)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured!
}

describe('[useReadingLinkPress]', () => {
  beforeEach(() => {
    mocks.sharedValues.length = 0
    mocks.withTiming.mockClear()
    mocks.interpolateColor.mockClear()
  })

  it('maps rest and press exclusively between the secondary and measure text colors', () => {
    const { linkStyle } = renderLinkPress(false)

    expect(linkStyle).toEqual({ color: colors.text.secondary })
    expect(mocks.interpolateColor).toHaveBeenCalledWith(
      0,
      [0, 1],
      [colors.text.secondary, colors.text.measure],
    )
  })

  it('uses the fast token on press-in and the normal token on release', () => {
    const { handlePressIn, handlePressOut } = renderLinkPress(false)

    act(() => handlePressIn())
    expect(mocks.withTiming).toHaveBeenLastCalledWith(1, {
      duration: duration.fast,
      easing: easing.gentle,
    })

    act(() => handlePressOut())
    expect(mocks.withTiming).toHaveBeenLastCalledWith(0, {
      duration: duration.normal,
      easing: easing.gentle,
    })
    expect(duration.fast).toBe(120)
    expect(duration.normal).toBe(180)
  })

  it('snaps to the same endpoints without timing when motion is reduced', () => {
    const { handlePressIn, handlePressOut } = renderLinkPress(true)

    act(() => handlePressIn())
    expect(mocks.sharedValues[0]?.value).toBe(1)
    act(() => handlePressOut())

    expect(mocks.sharedValues[0]?.value).toBe(0)
    expect(mocks.withTiming).not.toHaveBeenCalled()
  })
})
