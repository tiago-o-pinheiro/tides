import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
vi.mock('react-native-reanimated', () => ({
  Easing: new Proxy({}, { get: () => () => ({}) }),
}))

import { clearReadingWaitClock, markReadingRequested } from './reading-wait-clock'
import { signalInsightReconcile } from './insight-reconcile-signal'
import { useReadingWaitStage, type ReadingWaitEntry } from './use-reading-wait-stage'

let observed: number | null = null

const Probe = ({ entry }: { entry: ReadingWaitEntry | null }) => {
  observed = useReadingWaitStage(entry)
  return null
}

const mount = (entry: ReadingWaitEntry | null) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { entry }))
  })
  return renderer
}

const capturedSecondsAgo = (seconds: number): string => new Date(Date.now() - seconds * 1000).toISOString()

describe('[useReadingWaitStage]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 2, 12, 0, 0))
    clearReadingWaitClock()
    observed = null
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given an entry with no recorded request and no capture time, should start at the resting stage', () => {
    const renderer = mount({ id: 'old-entry' })
    expect(observed).toBe(3)
    renderer.unmount()
  })

  it('Given an unstamped entry captured more than two minutes ago, should be at the resting stage', () => {
    const renderer = mount({ id: 'old-entry', capturedAt: capturedSecondsAgo(121) })
    expect(observed).toBe(3)
    renderer.unmount()
  })

  it('Given an unstamped entry captured seconds ago, should start at the first stage and keep counting from its capture', () => {
    const renderer = mount({ id: 'fresh-entry', capturedAt: capturedSecondsAgo(3) })
    expect(observed).toBe(0)
    act(() => { vi.advanceTimersByTime(5_000) })
    expect(observed).toBe(1)
    renderer.unmount()
  })

  it('Given an unstamped entry captured ahead of the device clock, should rest rather than breathe without end', () => {
    const renderer = mount({ id: 'skewed-entry', capturedAt: capturedSecondsAgo(-3 * 24 * 60 * 60) })
    expect(observed).toBe(3)
    renderer.unmount()
  })

  it('Given a recorded request, should count from it over the capture time', () => {
    markReadingRequested('e1')
    const renderer = mount({ id: 'e1', capturedAt: capturedSecondsAgo(600) })
    expect(observed).toBe(0)
    renderer.unmount()
  })

  it('Given a reading requested just now, should move through the stages at 8, 25 and 120 seconds', () => {
    markReadingRequested('e1')
    const renderer = mount({ id: 'e1' })
    expect(observed).toBe(0)
    act(() => { vi.advanceTimersByTime(8_000) })
    expect(observed).toBe(1)
    act(() => { vi.advanceTimersByTime(17_000) })
    expect(observed).toBe(2)
    act(() => { vi.advanceTimersByTime(95_000) })
    expect(observed).toBe(3)
    renderer.unmount()
  })

  it('Given the page is reopened mid-wait, should keep the stage the clock already reached', () => {
    markReadingRequested('e1')
    vi.advanceTimersByTime(30_000)
    const renderer = mount({ id: 'e1' })
    expect(observed).toBe(2)
    renderer.unmount()
  })

  it('Given the request is recorded and signalled after the page mounted, should leave the resting stage', () => {
    const renderer = mount({ id: 'e2' })
    expect(observed).toBe(3)
    act(() => {
      markReadingRequested('e2')
      signalInsightReconcile('e2')
    })
    expect(observed).toBe(0)
    renderer.unmount()
  })

  it('Given no entry, should schedule nothing', () => {
    const renderer = mount(null)
    expect(vi.getTimerCount()).toBe(0)
    renderer.unmount()
  })
})
