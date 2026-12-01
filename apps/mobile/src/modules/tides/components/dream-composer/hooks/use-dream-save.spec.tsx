import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { HttpError } from '@tides/http-client'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  session: new AbortController(),
  post: vi.fn(),
  patch: vi.fn(),
  get: vi.fn(),
  remember: vi.fn(),
  enqueue: vi.fn(),
  updateById: vi.fn(),
  queued: [] as unknown[],
  keepDream: vi.fn(),
  dreamOnDay: vi.fn(),
}))

vi.mock('../../../../../core/services/auth', () => ({
  apiClient: { post: mocks.post, patch: mocks.patch, get: mocks.get },
  useAuth: () => ({ user: { id: 'u1' } }),
  authStore: { getSessionSignal: () => mocks.session.signal },
}))
vi.mock('../../../../../core/services/outbox', () => ({
  nextOutboxId: (prefix: string) => `${prefix}:1`,
  outboxStore: {
    all: () => mocks.queued,
    enqueue: mocks.enqueue,
    updateById: mocks.updateById,
  },
}))
vi.mock('../../../hooks/dream-list-cache', () => ({
  isPendingDreamId: (id: string) => id.startsWith('pending:'),
  keepDream: mocks.keepDream,
  dreamOnDay: mocks.dreamOnDay,
  rememberDreams: mocks.remember,
}))

import { useDreamSave } from './use-dream-save'

const CHANGE = { moodSlot: 3, descriptor: 'Bien', text: 'every door opens onto the sea' }

const dream = (id: string): Models.DreamEntry => ({
  id,
  userId: 'u1',
  localDayKey: '2026-10-09',
  capturedAt: '2026-10-09T07:00:00.000Z',
  moodSlot: 1,
  descriptor: 'Tranquilo',
  text: 'the sea',
  createdAt: '2026-10-09T07:00:01.000Z',
  updatedAt: '2026-10-09T07:00:01.000Z',
})

const networkError = () => new HttpError({ code: 'NETWORK_ERROR', message: 'offline', status: 0 })

const mounted: TestRenderer.ReactTestRenderer[] = []
afterEach(() => { act(() => mounted.splice(0).forEach((tree) => tree.unmount())) })

const mountSave = (existing: Models.DreamEntry | null, readOnly = false) => {
  const onSaved = vi.fn()
  const onError = vi.fn()
  let latest!: ReturnType<typeof useDreamSave>
  const Probe = () => {
    latest = useDreamSave({ existing, onSaved, onError, readOnly })
    return null
  }
  act(() => {
    mounted.push(TestRenderer.create(createElement(Probe)))
  })
  return {
    onSaved,
    onError,
    commit: (change = CHANGE) => act(async () => { await latest.commit(change) }),
    target: () => latest.target,
  }
}

const commitWith = async (existing: Models.DreamEntry | null) => {
  const save = mountSave(existing)
  await save.commit()
  return { onSaved: save.onSaved, onError: save.onError }
}

describe('[useDreamSave]', () => {
  beforeEach(() => {
    for (const mock of [mocks.post, mocks.patch, mocks.enqueue, mocks.updateById, mocks.keepDream, mocks.dreamOnDay, mocks.get, mocks.remember]) {
      mock.mockReset()
    }
    mocks.session = new AbortController()
    mocks.queued = []
  })

  it('drops save callbacks and cache writes after the session ends', async () => {
    let resolve!: (value: Models.DreamEntry) => void
    mocks.post.mockReturnValue(new Promise<Models.DreamEntry>((done) => { resolve = done }))
    const save = mountSave(null)
    const pending = save.commit()
    mocks.session.abort()
    await act(async () => resolve(dream('old-account')))
    await pending
    expect(mocks.keepDream).not.toHaveBeenCalled()
    expect(save.onSaved).not.toHaveBeenCalled()
    expect(save.onError).not.toHaveBeenCalled()
  })

  it('drops a conflict lookup before remembering dreams when the session ends', async () => {
    mocks.post.mockRejectedValue(new HttpError({ code: 'DREAM_ALREADY_EXISTS', message: 'exists', status: 409 }))
    let resolve!: (value: Models.DreamEntry[]) => void
    mocks.get.mockReturnValue(new Promise<Models.DreamEntry[]>((done) => { resolve = done }))
    const save = mountSave(null)
    const pending = save.commit()
    await act(async () => {})
    mocks.session.abort()
    await act(async () => resolve([dream('old-account')]))
    await pending
    expect(mocks.remember).not.toHaveBeenCalled()
    expect(save.onSaved).not.toHaveBeenCalled()
    expect(save.onError).not.toHaveBeenCalled()
  })

  it('refuses dream submission in read-only mode before sending or queueing', async () => {
    const save = mountSave(null, true)
    await save.commit()
    expect(mocks.post).not.toHaveBeenCalled()
    expect(mocks.patch).not.toHaveBeenCalled()
    expect(mocks.enqueue).not.toHaveBeenCalled()
  })

  it('Given a new dream, should post it with its local day and keep the server row', async () => {
    mocks.post.mockResolvedValue(dream('real-1'))

    const { onSaved } = await commitWith(null)

    expect(mocks.post).toHaveBeenCalledWith(
      '/dreams',
      expect.objectContaining({ ...CHANGE, capturedAt: expect.any(String) }),
      { params: { from: expect.any(String), to: expect.any(String) } },
    )
    expect(mocks.keepDream).toHaveBeenCalledWith(expect.objectContaining({ id: 'real-1' }))
    expect(onSaved).toHaveBeenCalledTimes(1)
  })

  it("Given today's dream, should patch it in place", async () => {
    mocks.patch.mockResolvedValue({ ...dream('real-1'), ...CHANGE })

    await commitWith(dream('real-1'))

    expect(mocks.patch).toHaveBeenCalledWith('/dreams/real-1', CHANGE, expect.anything())
    expect(mocks.post).not.toHaveBeenCalled()
  })

  it('Given the network is gone, should queue the dream encrypted in the outbox and count it as saved', async () => {
    mocks.post.mockRejectedValue(networkError())

    const { onSaved, onError } = await commitWith(null)

    expect(mocks.enqueue).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'dream-create', clientDreamId: 'pending:1', payload: expect.objectContaining(CHANGE) }),
    )
    expect(mocks.keepDream).toHaveBeenCalledWith(expect.objectContaining({ id: 'pending:1', text: CHANGE.text }))
    expect(onSaved).toHaveBeenCalledTimes(1)
    expect(onError).not.toHaveBeenCalled()
  })

  it('Given an edit of a dream still in the outbox, should rewrite the queued item and never PATCH a pending id', async () => {
    mocks.queued = [{ id: 'outbox:9', kind: 'dream-create', clientDreamId: 'pending:7', payload: { ...CHANGE, text: 'old' } }]

    await commitWith(dream('pending:7'))

    expect(mocks.updateById).toHaveBeenCalledWith('outbox:9', { payload: expect.objectContaining(CHANGE) })
    expect(mocks.patch).not.toHaveBeenCalled()
    expect(mocks.post).not.toHaveBeenCalled()
  })

  it('Given a pending dream that already synced, should patch the reconciled server row instead', async () => {
    mocks.dreamOnDay.mockReturnValue(dream('real-7'))
    mocks.patch.mockResolvedValue(dream('real-7'))

    await commitWith(dream('pending:7'))

    expect(mocks.patch).toHaveBeenCalledWith('/dreams/real-7', CHANGE, expect.anything())
  })

  it('Given an offline edit of a synced dream, should report the failure and keep the text in the sheet', async () => {
    mocks.patch.mockRejectedValue(networkError())

    const { onSaved, onError } = await commitWith(dream('real-1'))

    expect(onError).toHaveBeenCalledTimes(1)
    expect(onSaved).not.toHaveBeenCalled()
    expect(mocks.enqueue).not.toHaveBeenCalled()
  })

  it('Given a saved dream, should hand the saved row to the caller so the diary can focus its night', async () => {
    mocks.post.mockResolvedValue(dream('real-1'))

    const { onSaved } = await commitWith(null)

    expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ id: 'real-1' }))
  })

  it('Given an offline queue, should hand the pending row to the caller so the band paints at once', async () => {
    mocks.post.mockRejectedValue(networkError())

    const { onSaved } = await commitWith(null)

    expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ id: 'pending:1', text: CHANGE.text }))
  })

  it('Given a failed save, should keep the stamp and replay the same time and day after midnight', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 9, 14, 23, 58))
    mocks.post.mockRejectedValueOnce(new HttpError({ code: 'SERVER_ERROR', message: 'boom', status: 500 }))
    mocks.post.mockResolvedValueOnce(dream('real-1'))
    const save = mountSave(null)

    await save.commit()
    vi.setSystemTime(new Date(2026, 9, 15, 0, 3))
    await save.commit()
    vi.useRealTimers()

    expect(save.onError).toHaveBeenCalledTimes(1)
    expect(mocks.post).toHaveBeenCalledTimes(2)
    expect(mocks.post.mock.calls[1]).toEqual(mocks.post.mock.calls[0])
    expect(save.onSaved).toHaveBeenCalledTimes(1)
  })

  it('Given a failed edit, should report it and leave the person free to retry with the same words', async () => {
    mocks.patch.mockRejectedValueOnce(new HttpError({ code: 'SERVER_ERROR', message: 'boom', status: 500 }))
    mocks.patch.mockResolvedValueOnce(dream('real-1'))
    const save = mountSave(dream('real-1'))

    await save.commit()
    await save.commit()

    expect(save.onError).toHaveBeenCalledTimes(1)
    expect(mocks.patch).toHaveBeenCalledTimes(2)
    expect(save.onSaved).toHaveBeenCalledTimes(1)
  })

  it('Given the day already holds a dream from another device with the same words, should load it and close', async () => {
    mocks.post.mockRejectedValue(new HttpError({ code: 'DREAM_ALREADY_EXISTS', message: 'exists', status: 409 }))
    mocks.get.mockResolvedValue([])
    mocks.dreamOnDay.mockReturnValue({ ...dream('real-9'), ...CHANGE })

    const { onSaved, onError } = await commitWith(null)

    expect(mocks.get).toHaveBeenCalledWith('/dreams', { params: { from: expect.any(String), to: expect.any(String) } })
    expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({ id: 'real-9' }))
    expect(onError).not.toHaveBeenCalled()
  })

  it('Given the day already holds a different dream, should load it as the edit target and keep the unsent words', async () => {
    mocks.post.mockRejectedValueOnce(new HttpError({ code: 'DREAM_ALREADY_EXISTS', message: 'exists', status: 409 }))
    mocks.get.mockResolvedValue([])
    mocks.dreamOnDay.mockReturnValue(dream('real-9'))
    mocks.patch.mockResolvedValue({ ...dream('real-9'), ...CHANGE })
    const save = mountSave(null)

    await save.commit()

    expect(save.onSaved).not.toHaveBeenCalled()
    expect(save.onError).toHaveBeenCalledTimes(1)
    expect(save.target()?.id).toBe('real-9')

    await save.commit()

    expect(mocks.patch).toHaveBeenCalledWith('/dreams/real-9', CHANGE, expect.anything())
    expect(save.onSaved).toHaveBeenCalledTimes(1)
  })

  it('Given the network gone just before midnight, should queue the dream under the day it was written, for a relaunch to replay', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 9, 14, 23, 58))
    mocks.post.mockRejectedValue(networkError())
    const save = mountSave(null)

    await save.commit()
    vi.setSystemTime(new Date(2026, 9, 15, 0, 5))
    vi.useRealTimers()

    const queued = mocks.enqueue.mock.calls[0]![0] as { params: { from: string }; payload: { capturedAt: string } }
    expect(new Date(queued.params.from).getDate()).toBe(14)
    expect(new Date(queued.payload.capturedAt).getDate()).toBe(14)
  })
})
