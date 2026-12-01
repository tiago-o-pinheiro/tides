import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ active: true }))
vi.mock('../../../common/components/ambient-motion/hooks/use-app-active', () => ({ useAppActive: () => mocks.active }))

import { useLocalDayNow } from './use-local-day-now'

let now!: Date
let tree: TestRenderer.ReactTestRenderer | undefined
const Probe = () => { now = useLocalDayNow(); return null }

beforeEach(() => {
  mocks.active = true
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 9, 15, 23, 59, 59))
})
afterEach(() => {
  act(() => tree?.unmount())
  vi.useRealTimers()
})

describe('[useLocalDayNow]', () => {
  it('updates at local midnight without a foreground transition and schedules the following midnight', () => {
    act(() => { tree = TestRenderer.create(createElement(Probe)) })
    act(() => { vi.advanceTimersByTime(1000) })
    expect(now).toEqual(new Date(2026, 9, 16))
    act(() => { vi.advanceTimersByTime(24 * 60 * 60 * 1000) })
    expect(now).toEqual(new Date(2026, 9, 17))
  })

  it('catches up on foreground and cancels timers while inactive', () => {
    act(() => { tree = TestRenderer.create(createElement(Probe)) })
    mocks.active = false
    act(() => { tree!.update(createElement(Probe)) })
    expect(vi.getTimerCount()).toBe(0)
    vi.setSystemTime(new Date(2026, 9, 17, 9))
    mocks.active = true
    act(() => { tree!.update(createElement(Probe)) })
    expect(now).toEqual(new Date(2026, 9, 17, 9))
    expect(vi.getTimerCount()).toBe(1)
  })
})
