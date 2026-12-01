import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { EMAIL_AUTH_CODE_TTL_MINUTES } from '@tides/models'

const listeners = vi.hoisted(() => ({ change: [] as ((next: string) => void)[] }))

vi.mock('react-native', () => ({
  AppState: {
    addEventListener: (_event: string, handler: (next: string) => void) => {
      listeners.change.push(handler)
      return {
        remove: () => {
          listeners.change = listeners.change.filter((entry) => entry !== handler)
        },
      }
    },
  },
}))

import { useCodeClock } from './use-code-clock'

const TTL_MS = EMAIL_AUTH_CODE_TTL_MINUTES * 60 * 1000

type Clock = ReturnType<typeof useCodeClock>

const mount = () => {
  let latest: Clock
  const Probe = () => {
    latest = useCodeClock()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return () => latest
}

describe('[useCodeClock]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    listeners.change = []
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a fresh code, should be live until its life runs out', () => {
    const clock = mount()

    expect(clock().expired).toBe(false)

    act(() => {
      vi.advanceTimersByTime(TTL_MS - 1)
    })
    expect(clock().expired).toBe(false)

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(clock().expired).toBe(true)
  })

  it('Given the app comes back after a long absence, should find the rested state rather than a live field', () => {
    const clock = mount()

    act(() => {
      vi.setSystemTime(Date.now() + TTL_MS)
      for (const handler of listeners.change) handler('active')
    })

    expect(clock().expired).toBe(true)
  })

  it('Given a fresh code arrives, should start the life over rather than inherit the old one', () => {
    const clock = mount()
    act(() => {
      vi.advanceTimersByTime(TTL_MS)
    })
    expect(clock().expired).toBe(true)

    act(() => {
      clock().restart()
    })
    expect(clock().expired).toBe(false)

    act(() => {
      vi.advanceTimersByTime(TTL_MS - 1)
    })
    expect(clock().expired).toBe(false)
  })

  it('Given the attempts run out, should rest the code without waiting for the clock', () => {
    const clock = mount()

    act(() => {
      clock().expire()
    })

    expect(clock().expired).toBe(true)
  })
})
