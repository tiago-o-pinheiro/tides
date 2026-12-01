import { clearReplyDraft } from '../../lib/reply-draft-store'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HttpError } from '@tides/http-client'
import { type Models } from '@tides/models'
import { clearQueryStore, getQueryData, setQueryData } from '@tides/react-kit'

const mocks = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), show: vi.fn(), sent: vi.fn(), failed: vi.fn(), id: 0 }))
vi.mock('../../../../../../core/services/auth', () => ({ apiClient: { get: mocks.get, post: mocks.post } }))
vi.mock('../../../../../../core/services/outbox', () => ({ nextOutboxId: () => `reply:attempt:${++mocks.id}` }))
vi.mock('../../../../../../common/components/haze-host', () => ({ useHaze: () => ({ show: mocks.show }) }))
vi.mock('../../../../../language', () => ({ useTranslate: () => (key: string) => key }))

import { fetchDayExtras } from '../../../day-page/lib/day-extras-request'
import { useReplySend } from './use-reply-send'

const BASE: Models.DayExtras = { labels: [], replies: [], thread: null, support: false, canReply: true }
const networkError = () => new HttpError({ code: 'NETWORK_ERROR', status: 0, message: 'offline' })
const failedError = () => new HttpError({ code: 'UNKNOWN', status: 500, message: 'failed' })
const cache = () => getQueryData<Models.DayExtras>(['day-extras', 'e1'])!
let api!: ReturnType<typeof useReplySend>
let renderer!: TestRenderer.ReactTestRenderer
const Probe = () => { api = useReplySend({ onSent: mocks.sent, onFailure: mocks.failed }); return null }
const type = (text = 'mis palabras', turn: 1 | 2 = 1) => {
  act(() => { api.begin('e1', turn) })
  act(() => { api.setText(text) })
}

beforeEach(() => {
  clearReplyDraft('e1')
  clearQueryStore()
  vi.clearAllMocks()
  mocks.id = 0
  mocks.get.mockResolvedValue(BASE)
  setQueryData(['day-extras', 'e1'], BASE)
  act(() => { renderer = TestRenderer.create(createElement(Probe)) })
})
afterEach(() => { act(() => renderer.unmount()) })

describe('[useReplySend]', () => {
  it('returns to the day immediately with her words and a null answer, then caches the server extras', async () => {
    let finish!: (extras: Models.DayExtras) => void
    mocks.post.mockReturnValue(new Promise((resolve) => { finish = resolve }))
    type()
    let done!: Promise<void>
    await act(async () => { done = api.actions.send() })
    expect(mocks.sent).toHaveBeenCalledOnce()
    expect(cache().replies).toEqual([expect.objectContaining({ text: 'mis palabras', answer: null, turn: 1 })])
    expect(cache().canReply).toBe(false)
    const result: Models.DayExtras = { ...BASE, replies: [{ ...cache().replies[0]!, answer: 'te he leído' }] }
    await act(async () => { finish(result); await done })
    expect(cache()).toEqual(result)
    expect(api.draft).toBeNull()
  })

  it('keeps her text and the same clientTurnId when the same attempt is retried', async () => {
    mocks.post.mockRejectedValueOnce(failedError()).mockResolvedValueOnce(BASE)
    type()
    await act(async () => { await api.actions.send() })
    expect(api.draft).toMatchObject({ text: 'mis palabras', turn: 1, offline: false })
    expect(cache().replies).toEqual([])
    expect(mocks.failed).toHaveBeenCalledWith('e1', 1)
    expect(mocks.show).toHaveBeenCalledWith(expect.objectContaining({ message: 'reply.compose.failed.haze' }))
    await act(async () => { await api.actions.send() })
    expect(mocks.post.mock.calls[0]![1]).toEqual(mocks.post.mock.calls[1]![1])
  })

  it('creates a new id after success and for a changed retry', async () => {
    mocks.post.mockResolvedValueOnce(BASE).mockRejectedValueOnce(failedError()).mockResolvedValueOnce(BASE)
    type('primero')
    await act(async () => { await api.actions.send() })
    type('segundo', 2)
    await act(async () => { await api.actions.send() })
    act(() => api.setText('segundo, cambiado'))
    await act(async () => { await api.actions.send() })
    const ids = mocks.post.mock.calls.map((call) => call[1].clientTurnId)
    expect(new Set(ids).size).toBe(3)
  })

  it('stays on the face with the offline line and no post if the connection check fails', async () => {
    mocks.get.mockRejectedValue(networkError())
    type()
    await act(async () => { await api.actions.send() })
    expect(api.draft).toMatchObject({ text: 'mis palabras', offline: true })
    expect(mocks.sent).not.toHaveBeenCalled()
    expect(mocks.failed).not.toHaveBeenCalled()
    expect(mocks.post).not.toHaveBeenCalled()
    expect(mocks.show).not.toHaveBeenCalled()
  })

  it('reopens with her text and the offline line if the connection drops during the post', async () => {
    mocks.post.mockRejectedValue(networkError())
    type('todavía aquí', 2)
    await act(async () => { await api.actions.send() })
    expect(api.draft).toMatchObject({ text: 'todavía aquí', turn: 2, offline: true })
    expect(mocks.failed).toHaveBeenCalledWith('e1', 2)
    expect(cache().replies).toEqual([])
    expect(mocks.show).not.toHaveBeenCalled()
  })

  it('refetches extras on REPLY_CLOSED and reopens her unsent words with a failure haze', async () => {
    const closed = { ...BASE, canReply: false }
    mocks.post.mockRejectedValue(new HttpError({ code: 'REPLY_CLOSED', status: 409, message: 'closed' }))
    mocks.get.mockResolvedValueOnce(BASE).mockResolvedValueOnce(closed)
    type()
    await act(async () => { await api.actions.send() })
    expect(mocks.get).toHaveBeenCalledTimes(2)
    expect(cache()).toEqual(closed)
    expect(api.draft).toMatchObject({ text: 'mis palabras', turn: 1 })
    expect(mocks.failed).toHaveBeenCalledWith('e1', 1)
    expect(mocks.show).toHaveBeenCalledWith(expect.objectContaining({ message: 'reply.compose.failed.haze' }))
  })

  it('keeps the reply closed if the 409 refresh also fails', async () => {
    mocks.post.mockRejectedValue(new HttpError({ code: 'REPLY_CLOSED', status: 409, message: 'closed' }))
    mocks.get.mockResolvedValueOnce(BASE).mockRejectedValueOnce(networkError())
    type()
    await act(async () => { await api.actions.send() })
    expect(cache().canReply).toBe(false)
    expect(api.draft).toMatchObject({ text: 'mis palabras', turn: 1 })
    expect(mocks.failed).toHaveBeenCalledWith('e1', 1)
  })

  it('holds the submitted text and rejects duplicate sends during the connection check', async () => {
    let finish!: (extras: Models.DayExtras) => void
    mocks.get.mockReturnValue(new Promise((resolve) => { finish = resolve }))
    mocks.post.mockResolvedValue(BASE)
    type('the submitted text')
    let done!: Promise<void>
    act(() => { done = api.actions.send() })
    expect(api.draft?.checking).toBe(true)
    act(() => api.setText('a later edit'))
    await act(async () => { await api.actions.send() })
    expect(mocks.get).toHaveBeenCalledTimes(1)
    await act(async () => { finish(BASE); await done })
    expect(mocks.post).toHaveBeenCalledOnce()
    expect(mocks.post.mock.calls[0]![1].text).toBe('the submitted text')
  })

  it('prevents concurrent extras reads from replacing a pending optimistic turn', async () => {
    let finish!: (extras: Models.DayExtras) => void
    mocks.post.mockReturnValue(new Promise((resolve) => { finish = resolve }))
    type()
    let done!: Promise<void>
    await act(async () => { done = api.actions.send() })
    expect((await fetchDayExtras('e1')).replies[0]?.text).toBe('mis palabras')
    expect(mocks.get).toHaveBeenCalledTimes(1)
    await act(async () => { finish(BASE); await done })
  })

  it('cancels an existing extras GET before the optimistic turn is written', async () => {
    let releaseGet!: (extras: Models.DayExtras) => void
    mocks.get.mockReturnValueOnce(new Promise((resolve) => { releaseGet = resolve })).mockResolvedValueOnce(BASE)
    const oldRead = fetchDayExtras('e1')
    const signal = mocks.get.mock.calls[0]![1].signal as AbortSignal
    let finish!: (extras: Models.DayExtras) => void
    mocks.post.mockReturnValue(new Promise((resolve) => { finish = resolve }))
    type()
    let done!: Promise<void>
    await act(async () => { done = api.actions.send() })
    expect(signal.aborted).toBe(true)
    releaseGet(BASE)
    await oldRead
    await act(async () => { finish(BASE); await done })
  })

  it('seeds a pending draft after remount only for the matching entry and turn', async () => {
    let finish!: (extras: Models.DayExtras) => void
    mocks.post.mockReturnValueOnce(new Promise((resolve) => { finish = resolve }))
    type('still pending', 2)
    let done!: Promise<void>
    await act(async () => { done = api.actions.send() })
    act(() => renderer.unmount())
    act(() => { renderer = TestRenderer.create(createElement(Probe)) })
    act(() => { api.begin('other-entry', 2) })
    expect(api.draft?.text).toBe('')
    act(() => { api.begin('e1', 1) })
    expect(api.draft?.text).toBe('')
    act(() => { api.begin('e1', 2) })
    expect(api.draft?.text).toBe('still pending')
    await act(async () => { await api.actions.send() })
    expect(mocks.post).toHaveBeenCalledOnce()
    await act(async () => { finish(BASE); await done })
    act(() => { api.begin('e1', 2) })
    expect(api.draft?.text).toBe('')
  })

  it('does not restore a canceled recovery when an older unmounted POST fails', async () => {
    let reject!: (error: Error) => void
    mocks.post.mockReturnValueOnce(new Promise((_resolve, fail) => { reject = fail }))
    type()
    let done!: Promise<void>
    await act(async () => { done = api.actions.send() })
    act(() => renderer.unmount())
    act(() => { renderer = TestRenderer.create(createElement(Probe)) })
    act(() => { api.begin('e1', 1) })
    expect(api.draft?.text).toBe('mis palabras')
    act(() => api.actions.cancel())
    await act(async () => { reject(failedError()); await done })
    act(() => { api.begin('e1', 1) })
    expect(api.draft?.text).toBe('')
    expect(cache().replies).toEqual([])
  })

  it('clears a failed recovery on explicit cancel, including edits to recovered words', async () => {
    mocks.post.mockRejectedValue(failedError())
    type()
    await act(async () => { await api.actions.send() })
    act(() => api.setText('edited recovery'))
    act(() => renderer.unmount())
    act(() => { renderer = TestRenderer.create(createElement(Probe)) })
    act(() => { api.begin('e1', 1) })
    expect(api.draft?.text).toBe('edited recovery')
    act(() => api.actions.cancel())
    act(() => { api.begin('e1', 1) })
    expect(api.draft?.text).toBe('')
  })

  it('discards typed text on cancel without posting', () => {
    type()
    act(() => api.actions.cancel())
    expect(api.draft).toBeNull()
    expect(mocks.post).not.toHaveBeenCalled()
  })

  it('does not send after cancel while the connection check is pending', async () => {
    let finish!: (extras: Models.DayExtras) => void
    mocks.get.mockReturnValue(new Promise((resolve) => { finish = resolve }))
    type()
    let done!: Promise<void>
    act(() => { done = api.actions.send() })
    act(() => api.actions.cancel())
    await act(async () => { finish(BASE); await done })
    expect(api.draft).toBeNull()
    expect(mocks.sent).not.toHaveBeenCalled()
    expect(mocks.post).not.toHaveBeenCalled()
  })
})
