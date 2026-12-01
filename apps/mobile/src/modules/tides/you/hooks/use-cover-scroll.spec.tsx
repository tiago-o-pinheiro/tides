import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => ({}))

vi.mock('react-native-reanimated', async () => {
  const { useRef } = await import('react')
  return { useSharedValue: (initial: number) => useRef({ value: initial }).current }
})

import { useCoverScroll } from './use-cover-scroll'

type Scroll = ReturnType<typeof useCoverScroll>

const mount = (restUntil: number) => {
  const latest: { current: Scroll | null } = { current: null }
  const Probe = () => {
    latest.current = useCoverScroll(restUntil)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  const scrollTo = (y: number) =>
    act(() => {
      latest.current?.handleScroll({ nativeEvent: { contentOffset: { y } } } as never)
    })
  return { latest, scrollTo }
}

describe('useCoverScroll', () => {
  it('Given a fresh page, should start over the cover', () => {
    expect(mount(188).latest.current?.isOverCover).toBe(true)
  })

  it('Given a scroll past the rest offset, should leave the cover and mirror the offset', () => {
    const { latest, scrollTo } = mount(188)
    scrollTo(188)
    expect(latest.current?.isOverCover).toBe(false)
    expect(latest.current?.scrollY.value).toBe(188)
  })

  it('Given a scroll back above the rest offset, should return over the cover', () => {
    const { latest, scrollTo } = mount(188)
    scrollTo(300)
    scrollTo(40)
    expect(latest.current?.isOverCover).toBe(true)
  })
})
