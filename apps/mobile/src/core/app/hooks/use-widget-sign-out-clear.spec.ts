import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { AuthStatus } from '../../services/auth'

const mocks = vi.hoisted(() => ({
  clearWidgetPayload: vi.fn(async () => {}),
  requestSkyWidgetUpdate: vi.fn(async () => {}),
  requestTodayWidgetUpdate: vi.fn(async () => {}),
}))

vi.mock('../../../modules/widget', () => ({
  clearWidgetPayload: mocks.clearWidgetPayload,
  requestSkyWidgetUpdate: mocks.requestSkyWidgetUpdate,
  requestTodayWidgetUpdate: mocks.requestTodayWidgetUpdate,
}))

const { useWidgetSignOutClear } = await import('./use-widget-sign-out-clear')

const flushMicrotasks = async (turns = 4): Promise<void> => {
  for (let i = 0; i < turns; i += 1) {
    await Promise.resolve()
  }
}

describe('[useWidgetSignOutClear]', () => {
  let renderer: TestRenderer.ReactTestRenderer | null

  const Harness = ({ status }: { status: AuthStatus }) => {
    useWidgetSignOutClear(status)
    return null
  }

  beforeEach(() => {
    vi.clearAllMocks()
    renderer = null
  })

  afterEach(() => {
    renderer?.unmount()
    renderer = null
  })

  it('Given the app mounts already signed out, should not clear the widget on mount', async () => {
    await act(async () => {
      renderer = TestRenderer.create(createElement(Harness, { status: 'guest' }))
      await flushMicrotasks()
    })

    expect(mocks.clearWidgetPayload).not.toHaveBeenCalled()
  })

  it('Given a transition from authed to guest, should clear the payload and request a widget redraw', async () => {
    await act(async () => {
      renderer = TestRenderer.create(createElement(Harness, { status: 'authed' }))
      await flushMicrotasks()
    })

    await act(async () => {
      renderer!.update(createElement(Harness, { status: 'guest' }))
      await flushMicrotasks()
    })

    expect(mocks.clearWidgetPayload).toHaveBeenCalledTimes(1)
    expect(mocks.requestSkyWidgetUpdate).toHaveBeenCalledTimes(1)
  })

  it('Given a transition from authed to guest, should redraw the Today widget too — a stale mood word left on the home screen after sign-out is the leak this catches', async () => {
    await act(async () => {
      renderer = TestRenderer.create(createElement(Harness, { status: 'authed' }))
      await flushMicrotasks()
    })

    await act(async () => {
      renderer!.update(createElement(Harness, { status: 'guest' }))
      await flushMicrotasks()
    })

    expect(mocks.requestTodayWidgetUpdate).toHaveBeenCalledTimes(1)
  })

  it('Given a transition from loading to guest, should not clear here — this covers both a true cold start (never authed) and an expired session evicted straight to guest before this hook ever observed "authed"; the latter is cleared by evict() in auth-bootstrap, not by this hook', async () => {
    await act(async () => {
      renderer = TestRenderer.create(createElement(Harness, { status: 'loading' }))
      await flushMicrotasks()
    })

    await act(async () => {
      renderer!.update(createElement(Harness, { status: 'guest' }))
      await flushMicrotasks()
    })

    expect(mocks.clearWidgetPayload).not.toHaveBeenCalled()
  })

  it('Given status changes between two non-guest values, should not clear', async () => {
    await act(async () => {
      renderer = TestRenderer.create(createElement(Harness, { status: 'authed' }))
      await flushMicrotasks()
    })

    await act(async () => {
      renderer!.update(createElement(Harness, { status: 'authed-pending' }))
      await flushMicrotasks()
    })

    expect(mocks.clearWidgetPayload).not.toHaveBeenCalled()
  })

  it('Given signing out twice in a row (second render also guest), should only clear once', async () => {
    await act(async () => {
      renderer = TestRenderer.create(createElement(Harness, { status: 'authed' }))
      await flushMicrotasks()
    })

    await act(async () => {
      renderer!.update(createElement(Harness, { status: 'guest' }))
      await flushMicrotasks()
    })

    await act(async () => {
      renderer!.update(createElement(Harness, { status: 'guest' }))
      await flushMicrotasks()
    })

    expect(mocks.clearWidgetPayload).toHaveBeenCalledTimes(1)
  })
})
