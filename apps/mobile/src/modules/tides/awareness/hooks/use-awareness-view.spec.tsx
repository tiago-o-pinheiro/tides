import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { clearQueryStore, setQueryData } from '@tides/react-kit'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  fetch: vi.fn(),
  userId: 'u1' as string | null,
}))

vi.mock('../awareness.api', () => ({ fetchAwarenessView: mocks.fetch }))
vi.mock('../../../../core/services/auth', () => ({
  useAuth: () => ({ user: mocks.userId === null ? null : { id: mocks.userId } }),
}))

import { localDateString } from '../../lib/local-date'
import { awarenessViewKey, useAwarenessView } from './use-awareness-view'

const VIEW = (marker: string): Models.AwarenessView => ({
  impressions: [],
  setAside: [],
  echoes: { key: marker },
  enabled: true,
  consent: 'granted',
  offerable: true,
})

const flush = () => act(async () => {})

const harness = (options?: Parameters<typeof useAwarenessView>[0]) => {
  let state: ReturnType<typeof useAwarenessView> | null = null
  const Probe = () => {
    state = useAwarenessView(options)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return () => state!
}

describe('[useAwarenessView]', () => {
  beforeEach(() => {
    clearQueryStore()
    mocks.fetch.mockReset()
    mocks.userId = 'u1'
  })

  it('Given a signed-in user, should ask for the view of the device\'s local day', async () => {
    mocks.fetch.mockResolvedValue(VIEW('a'))

    const read = harness()
    await flush()

    const today = localDateString(new Date())
    expect(mocks.fetch).toHaveBeenCalledWith(today)
    expect(read().localDay).toBe(today)
    expect(read().view).toEqual(VIEW('a'))
  })

  it('Given no user, should not ask', async () => {
    mocks.userId = null

    const read = harness()
    await flush()

    expect(mocks.fetch).not.toHaveBeenCalled()
    expect(read().view).toBeNull()
  })

  it('Given the request fails, should hold no view and say nothing', async () => {
    mocks.fetch.mockRejectedValue(new Error('offline'))

    const read = harness()
    await flush()

    expect(read().view).toBeNull()
  })

  it('Given nothing is held yet, should ask once on first mount', async () => {
    mocks.fetch.mockResolvedValue(VIEW('a'))

    harness()
    await flush()

    expect(mocks.fetch).toHaveBeenCalledTimes(1)
  })

  it('Given a view already held when the screen mounts, should show it and ask again for a fresh one', async () => {
    setQueryData(awarenessViewKey('u1', localDateString(new Date())), VIEW('held'))
    mocks.fetch.mockResolvedValue(VIEW('fresh'))

    const read = harness()
    expect(read().view).toEqual(VIEW('held'))
    await flush()

    expect(mocks.fetch).toHaveBeenCalledTimes(1)
    expect(read().view).toEqual(VIEW('fresh'))
  })

  it('Given a surface that only reads, should not ask again when a view is already held', async () => {
    setQueryData(awarenessViewKey('u1', localDateString(new Date())), VIEW('held'))

    const read = harness({ refreshOnMount: false })
    await flush()

    expect(mocks.fetch).not.toHaveBeenCalled()
    expect(read().view).toEqual(VIEW('held'))
  })
})
