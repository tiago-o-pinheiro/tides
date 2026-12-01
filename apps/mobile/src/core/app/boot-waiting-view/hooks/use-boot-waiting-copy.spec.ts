import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t, inOut: (fn: unknown) => fn, sin: (t: number) => t },
}))

import { delay } from '@tides/styleguide'
import { useBootWaitingCopy } from './use-boot-waiting-copy'
import type { AuthStatus } from '../../../services/auth'

const renderCopy = (authStatus: AuthStatus) => {
  let captured: ReturnType<typeof useBootWaitingCopy> | undefined
  let renderer!: TestRenderer.ReactTestRenderer
  const Probe = ({ status }: { status: AuthStatus }) => {
    captured = useBootWaitingCopy(status)
    return null
  }
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { status: authStatus }))
  })
  return {
    get: () => captured!,
    rerender: (nextStatus: AuthStatus) => {
      act(() => {
        renderer.update(createElement(Probe, { status: nextStatus }))
      })
    },
  }
}

describe('[useBootWaitingCopy]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the grace delay has not elapsed, should not show the line', () => {
    const probe = renderCopy('loading')

    expect(probe.get()).toEqual({ show: false })
  })

  it('Given just under the grace delay, should still not show', () => {
    const probe = renderCopy('loading')

    act(() => {
      vi.advanceTimersByTime(delay.ambient - 1)
    })

    expect(probe.get()).toEqual({ show: false })
  })

  it('Given the grace delay elapses while loading, should show the settling copy', () => {
    const probe = renderCopy('loading')

    act(() => {
      vi.advanceTimersByTime(delay.ambient)
    })

    expect(probe.get()).toEqual({ show: true, textKey: 'app.boot.settling' })
  })

  it('Given the grace delay elapses while authed-pending, should show the holding copy', () => {
    const probe = renderCopy('authed-pending')

    act(() => {
      vi.advanceTimersByTime(delay.ambient)
    })

    expect(probe.get()).toEqual({ show: true, textKey: 'app.boot.holding' })
  })

  it('Given status transitions to authed-pending after the line is already showing, should swap the copy in place with no second timer', () => {
    const probe = renderCopy('loading')

    act(() => {
      vi.advanceTimersByTime(delay.ambient)
    })
    expect(probe.get()).toEqual({ show: true, textKey: 'app.boot.settling' })

    probe.rerender('authed-pending')

    expect(probe.get()).toEqual({ show: true, textKey: 'app.boot.holding' })
  })
})
