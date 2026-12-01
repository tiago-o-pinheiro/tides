import { createElement, useEffect, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({
  useSharedValue: (value: unknown) => useRef({ value }).current,
  useAnimatedScrollHandler: (handler: (event: { contentOffset: { y: number } }) => void) => handler,
  useAnimatedReaction: (prepare: () => unknown, react: (current: unknown, previous: unknown) => void) => {
    const previous = useRef<unknown>(null)
    useEffect(() => {
      const current = prepare()
      react(current, previous.current)
      previous.current = current
    })
  },
  runOnJS: (callback: (value: boolean) => void) => callback,
}))

import { useAnimatedCoverScroll } from './use-animated-cover-scroll'

const mount = (initialFlipAt: number) => {
  let latest!: ReturnType<typeof useAnimatedCoverScroll>
  const Probe = ({ flipAt }: { flipAt: number }) => {
    latest = useAnimatedCoverScroll(flipAt)
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { flipAt: initialFlipAt }))
  })
  const scrollTo = (y: number) =>
    act(() => {
      ;(latest.scrollHandler as unknown as (event: { contentOffset: { y: number } }) => void)({ contentOffset: { y } })
      renderer.update(createElement(Probe, { flipAt: currentFlipAt }))
    })
  let currentFlipAt = initialFlipAt
  const moveThreshold = (flipAt: number) =>
    act(() => {
      currentFlipAt = flipAt
      renderer.update(createElement(Probe, { flipAt }))
    })
  return { result: () => latest, scrollTo, moveThreshold }
}

describe('[useAnimatedCoverScroll]', () => {
  it('Given a fresh page, should report the cover as under the status bar', () => {
    expect(mount(100).result().isOverCover).toBe(true)
  })

  it('Given a scroll across the flip offset and back, should hand ownership over and back only at the crossing', () => {
    const page = mount(100)

    page.scrollTo(99)
    expect(page.result().isOverCover).toBe(true)
    page.scrollTo(100)
    expect(page.result().isOverCover).toBe(false)
    page.scrollTo(400)
    expect(page.result().isOverCover).toBe(false)
    page.scrollTo(10)
    expect(page.result().isOverCover).toBe(true)
  })

  it('Given any scroll, should write the offset to the shared value on the same event', () => {
    const page = mount(100)

    page.scrollTo(57)

    expect(page.result().scrollY.value).toBe(57)
  })

  it('Given a stop at 150, when the threshold moves from 148 to 160, should hand the status bar back without another scroll event', () => {
    const page = mount(148)

    page.scrollTo(150)
    expect(page.result().isOverCover).toBe(false)
    page.moveThreshold(160)
    expect(page.result().isOverCover).toBe(true)
    page.moveThreshold(148)
    expect(page.result().isOverCover).toBe(false)
  })
})
