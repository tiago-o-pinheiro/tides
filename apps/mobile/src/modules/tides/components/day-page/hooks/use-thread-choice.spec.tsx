import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'
import { clearQueryStore, getQueryData, setQueryData } from '@tides/react-kit'

const mocks = vi.hoisted(() => ({
  put: vi.fn(),
  delete: vi.fn(),
  show: vi.fn(),
}))

vi.mock('../../../../../core/services/auth', () => ({ apiClient: { put: mocks.put, delete: mocks.delete }, useAuth: () => ({ user: { id: 'u1' } }) }))
vi.mock('../../../../../common/components/haze-host', () => ({ useHaze: () => ({ show: mocks.show }) }))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))

import { useThreadChoice } from './use-thread-choice'

const OPEN_OFFER: Models.ThreadOffer = { label: 'la reunión', state: 'open', threadId: null }

const threadNow = () => getQueryData<Models.DayExtras>(['day-extras', 'e1'])?.thread

let api: ReturnType<typeof useThreadChoice> | null = null

const Probe = () => {
  api = useThreadChoice('e1')
  return null
}

describe('[useThreadChoice]', () => {
  beforeEach(() => {
    clearQueryStore()
    mocks.put.mockReset()
    mocks.show.mockReset()
    setQueryData<Models.DayExtras>(['day-extras', 'e1'], {
      labels: [],
      thread: OPEN_OFFER,
      replies: [],
      canReply: false,
      support: false,
    })
    act(() => {
      TestRenderer.create(createElement(Probe))
    })
  })

  it('Given keep, should show the thread kept at once and settle on what the server says', async () => {
    setQueryData(['kept-thread', 'u1'], null)
    setQueryData(['kept-thread', 'other-user'], null)
    let release!: (offer: Models.ThreadOffer) => void
    mocks.put.mockReturnValue(new Promise((resolve) => (release = resolve)))

    let done!: Promise<boolean>
    act(() => {
      done = api!.keep()
    })
    expect(threadNow()?.state).toBe('kept')
    expect(mocks.put).toHaveBeenCalledWith('/mood-entries/e1/thread', { choice: 'keep' })

    await act(async () => {
      release({ label: 'la reunión', state: 'kept', threadId: 't1' })
      await done
    })
    expect(threadNow()).toEqual({ label: 'la reunión', state: 'kept', threadId: 't1' })
    expect(mocks.show).not.toHaveBeenCalled()
    expect(getQueryData(['kept-thread', 'u1'])).toBeUndefined()
    expect(getQueryData(['kept-thread', 'other-user'])).toBeNull()
  })

  it('Given resume, should send keep and hand back the offer with its thread id', async () => {
    setQueryData(['kept-thread', 'u1'], null)
    mocks.put.mockResolvedValue({ label: 'la reunión', state: 'kept', threadId: 't1' })
    let offer: Models.ThreadOffer | null = null
    await act(async () => {
      offer = await api!.resume()
    })
    expect(mocks.put).toHaveBeenCalledWith('/mood-entries/e1/thread', { choice: 'keep' })
    expect(offer).toEqual({ label: 'la reunión', state: 'kept', threadId: 't1' })
  })

  it('Given decline, should send decline and show the thread declined', async () => {
    setQueryData(['kept-thread', 'u1'], null)
    mocks.put.mockResolvedValue({ label: 'la reunión', state: 'declined', threadId: null })

    await act(async () => {
      await api!.decline()
    })

    expect(mocks.put).toHaveBeenCalledWith('/mood-entries/e1/thread', { choice: 'decline' })
    expect(threadNow()?.state).toBe('declined')
    expect(getQueryData(['kept-thread', 'u1'])).toBeUndefined()
  })

  it('Given a failure, should return the thread to open and show the haze', async () => {
    setQueryData(['kept-thread', 'u1'], null)
    mocks.put.mockRejectedValue(new Error('offline'))

    let ok = true
    await act(async () => {
      ok = await api!.keep()
    })

    expect(ok).toBe(false)
    expect(threadNow()).toEqual(OPEN_OFFER)
    expect(getQueryData(['kept-thread', 'u1'])).toBeNull()
    expect(mocks.show).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'day.thread.failed.haze', tone: 'unmet' }),
    )
  })
})

describe('M2 thread cache refresh and unchosen drop', () => {
  beforeEach(() => {
    clearQueryStore()
    setQueryData<Models.DayExtras>(['day-extras', 'e1'], { labels: [], thread: OPEN_OFFER, replies: [], canReply: false, support: false })
    act(() => { TestRenderer.create(createElement(Probe)) })
  })
  const seedSurfaces = () => {
    setQueryData(['echoes-overview', 'u1'], { marker: 'overview' })
    setQueryData(['open-threads', 'u1'], { marker: 'open' })
    setQueryData(['kept-thread', 'u1'], { marker: 'kept' })
    setQueryData(['mood-entries', 'u1'], [])
  }
  const expectRefreshed = () => {
    for (const key of ['echoes-overview', 'open-threads', 'kept-thread', 'mood-entries']) {
      expect(getQueryData([key, 'u1'])).toBeUndefined()
    }
  }
  it('refreshes overview, open threads, kept thread and diary after keep', async () => {
    seedSurfaces(); mocks.put.mockResolvedValue({ ...OPEN_OFFER, state: 'kept', threadId: 'new' })
    await act(async () => { await api!.keep() })
    expectRefreshed()
  })
  it('drops an unchosen offer through DELETE, without recording a decline', async () => {
    seedSurfaces(); mocks.delete.mockResolvedValue(undefined); mocks.put.mockClear()
    await act(async () => { expect(await api!.drop()).toBe(true) })
    expect(mocks.delete).toHaveBeenCalledWith('/mood-entries/e1/thread')
    expect(mocks.put).not.toHaveBeenCalled(); expect(threadNow()).toBeNull()
    expectRefreshed()
  })
  it('rolls back the day offer and preserves caches if the unchosen drop fails', async () => {
    seedSurfaces(); mocks.delete.mockRejectedValue(new Error('offline'))
    await act(async () => { expect(await api!.drop()).toBe(false) })
    expect(threadNow()).toEqual(OPEN_OFFER)
    expect(getQueryData(['open-threads', 'u1'])).toEqual({ marker: 'open' })
  })
})
