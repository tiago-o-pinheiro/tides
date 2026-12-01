import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'
import { clearQueryStore, getQueryData, setQueryData } from '@tides/react-kit'

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  active: true,
}))

vi.mock('../../../../../core/services/auth', () => ({ apiClient: { get: mocks.get } }))
vi.mock('../../../../../common/components/ambient-motion/hooks/use-app-active', () => ({
  useAppActive: () => mocks.active,
}))

import { useDayExtras } from './use-day-extras'
import { beginReplyRequest, endReplyRequest } from '../lib/day-extras-request'

const extras = (labelCount: number): Models.DayExtras => ({
  labels: Array.from({ length: labelCount }, (_, index) => ({
    labelId: `l${index}`,
    kind: 'theme',
    key: `k${index}`,
    display: null,
    span: 'trabajo',
  })),
  thread: null,
  replies: [],
  canReply: false,
  support: false,
})

let latest: ReturnType<typeof useDayExtras> | null = null
let renderer: TestRenderer.ReactTestRenderer

const Probe = (args: Parameters<typeof useDayExtras>[0]) => {
  latest = useDayExtras(args)
  return null
}

const mount = async (args: Parameters<typeof useDayExtras>[0]) => {
  await act(async () => {
    renderer = TestRenderer.create(createElement(Probe, args))
  })
}

const update = async (args: Parameters<typeof useDayExtras>[0]) => {
  await act(async () => {
    renderer.update(createElement(Probe, args))
  })
}

describe('[useDayExtras]', () => {
  beforeEach(() => {
    clearQueryStore()
    mocks.get.mockReset()
    mocks.get.mockResolvedValue(extras(1))
    mocks.active = true
    latest = null
  })

  afterEach(() => { act(() => renderer?.unmount()); vi.useRealTimers(); endReplyRequest('e1') })

  it('mounts without a navigation container or mock and fetches the saved entry', async () => {
    await mount({ entryId: 'e1', readingArrived: false })

    expect(mocks.get).toHaveBeenCalledWith('/mood-entries/e1/day', { signal: expect.any(AbortSignal) })
    expect(getQueryData(['day-extras', 'e1'])).toEqual(extras(1))
    expect(latest?.extras).toEqual(extras(1))
  })

  it('keeps a pending reply through foreground and reading-arrival refetches, discarding an older GET', async () => {
    let finish!: (data: Models.DayExtras) => void
    mocks.get.mockReturnValueOnce(new Promise((resolve) => { finish = resolve }))
    await mount({ entryId: 'e1', readingArrived: false })
    const signal = mocks.get.mock.calls[0]![1].signal as AbortSignal
    const optimistic: Models.DayExtras = {
      ...extras(1),
      replies: [{ id: 'reply:pending', turn: 1, text: 'still waiting', answer: null, answerSource: null, support: false, createdAt: '2026-10-29T10:00:00Z' }],
    }
    act(() => {
      beginReplyRequest('e1')
      setQueryData(['day-extras', 'e1'], optimistic)
    })
    try {
      expect(signal.aborted).toBe(true)
      await act(async () => { finish(extras(0)) })
      mocks.active = false
      await update({ entryId: 'e1', readingArrived: false })
      mocks.active = true
      await update({ entryId: 'e1', readingArrived: false })
      await update({ entryId: 'e1', readingArrived: true })
      expect(mocks.get).toHaveBeenCalledTimes(1)
      expect(latest?.extras).toEqual(optimistic)
      expect(getQueryData(['day-extras', 'e1'])).toEqual(optimistic)
    } finally {
      endReplyRequest('e1')
    }
  })

  it('polls an idempotent null answer every five seconds and stops immediately when answered', async () => {
    vi.useFakeTimers()
    const waiting: Models.DayExtras = { ...extras(1), replies: [{ id: 'r1', turn: 1, text: 'her words', answer: null, answerSource: null, support: false, createdAt: new Date().toISOString() }] }
    mocks.get.mockResolvedValue(waiting)
    await mount({ entryId: 'e1', readingArrived: true })
    await act(async () => { await vi.advanceTimersByTimeAsync(4999) })
    expect(mocks.get).toHaveBeenCalledTimes(1)
    await act(async () => { await vi.advanceTimersByTimeAsync(1) })
    expect(mocks.get).toHaveBeenCalledTimes(2)
    mocks.get.mockResolvedValue({ ...waiting, replies: [{ ...waiting.replies[0]!, answer: 'received' }] })
    await act(async () => { await vi.advanceTimersByTimeAsync(5000) })
    expect(latest?.extras?.replies[0]?.answer).toBe('received')
    const reads = mocks.get.mock.calls.length
    await act(async () => { await vi.advanceTimersByTimeAsync(100000) })
    expect(mocks.get).toHaveBeenCalledTimes(reads)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('makes no polling requests while a local POST is pending or while backgrounded', async () => {
    vi.useFakeTimers()
    const waiting: Models.DayExtras = { ...extras(1), replies: [{ id: 'r1', turn: 1, text: 'her words', answer: null, answerSource: null, support: false, createdAt: new Date().toISOString() }] }
    setQueryData(['day-extras', 'e1'], waiting)
    mocks.get.mockResolvedValue(waiting)
    beginReplyRequest('e1')
    const args = { entryId: 'e1', readingArrived: true }
    await mount(args)
    await act(async () => { await vi.advanceTimersByTimeAsync(10000) })
    expect(mocks.get).not.toHaveBeenCalled()
    act(() => endReplyRequest('e1'))
    await act(async () => { await vi.advanceTimersByTimeAsync(5000) })
    expect(mocks.get).toHaveBeenCalledTimes(1)
    mocks.active = false
    await update(args)
    await act(async () => { await vi.advanceTimersByTimeAsync(10000) })
    expect(mocks.get).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
    mocks.active = true
    await update(args)
    expect(mocks.get).toHaveBeenCalledTimes(2)
    await act(async () => { await vi.advanceTimersByTimeAsync(5000) })
    expect(mocks.get).toHaveBeenCalledTimes(3)
  })

  it('bounds waiting to 75 seconds from first sight, without restarting on cache writes', async () => {
    vi.useFakeTimers()
    const waiting: Models.DayExtras = { ...extras(1), replies: [{ id: 'r1', turn: 1, text: 'her words', answer: null, answerSource: null, support: false, createdAt: new Date().toISOString() }] }
    mocks.get.mockImplementation(async () => ({ ...waiting, replies: [...waiting.replies] }))
    await mount({ entryId: 'e1', readingArrived: true })
    for (let elapsed = 0; elapsed < 75000; elapsed += 5000) {
      await act(async () => { await vi.advanceTimersByTimeAsync(5000) })
    }
    expect(mocks.get).toHaveBeenCalledTimes(16)
    expect(vi.getTimerCount()).toBe(0)
    await act(async () => { await vi.advanceTimersByTimeAsync(100000) })
    expect(mocks.get).toHaveBeenCalledTimes(16)
  })

  it('has no polling timer when no reply is waiting', async () => {
    vi.useFakeTimers()
    await mount({ entryId: 'e1', readingArrived: true })
    await act(async () => { await vi.advanceTimersByTimeAsync(100000) })
    expect(mocks.get).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('Given a pending entry id, should not fetch', async () => {
    await mount({ entryId: 'pending:abc', readingArrived: false })

    expect(mocks.get).not.toHaveBeenCalled()
    expect(latest?.extras).toBeNull()
  })

  it('Given no entry, should not fetch', async () => {
    await mount({ entryId: null, readingArrived: false })

    expect(mocks.get).not.toHaveBeenCalled()
  })

  it('Given the reading arrives after mount, should refetch once', async () => {
    await mount({ entryId: 'e1', readingArrived: false })
    mocks.get.mockResolvedValue(extras(3))
    await update({ entryId: 'e1', readingArrived: true })

    expect(mocks.get).toHaveBeenCalledTimes(2)
    expect(latest?.extras?.labels).toHaveLength(3)

    await update({ entryId: 'e1', readingArrived: true })
    expect(mocks.get).toHaveBeenCalledTimes(2)
  })

  it('Given the reading is already there at mount, should fetch only once', async () => {
    await mount({ entryId: 'e1', readingArrived: true })

    expect(mocks.get).toHaveBeenCalledTimes(1)
  })

  it('refetches only when the app returns to the foreground', async () => {
    const args = { entryId: 'e1', readingArrived: false }
    await mount(args)
    await update(args)
    expect(mocks.get).toHaveBeenCalledTimes(1)

    mocks.active = false
    await update(args)
    expect(mocks.get).toHaveBeenCalledTimes(1)
    mocks.get.mockResolvedValue(extras(2))
    mocks.active = true
    await update(args)
    expect(mocks.get).toHaveBeenCalledTimes(2)
    expect(latest?.extras?.labels).toHaveLength(2)
    await update(args)
    expect(mocks.get).toHaveBeenCalledTimes(2)
  })

  it.each([null, 'pending:abc'])('does not fetch %s on a foreground transition', async (entryId) => {
    mocks.active = false
    await mount({ entryId, readingArrived: false })
    mocks.active = true
    await update({ entryId, readingArrived: false })
    expect(mocks.get).not.toHaveBeenCalled()
  })

  describe('settled', () => {
    it('Given cached extras and a refresh in flight, should stay settled', async () => {
      setQueryData(['day-extras', 'e1'], extras(1))
      mocks.get.mockReturnValue(new Promise(() => {}))
      await mount({ entryId: 'e1', readingArrived: false })
      await act(async () => {
        void latest?.refetch()
      })

      expect(mocks.get).toHaveBeenCalledTimes(1)
      expect(latest?.settled).toBe(true)
    })

    it('Given no cached extras and the first fetch still out, should not be settled', async () => {
      mocks.get.mockReturnValue(new Promise(() => {}))
      await mount({ entryId: 'e1', readingArrived: false })

      expect(latest?.settled).toBe(false)
    })

    it('Given the first fetch answering, should be settled', async () => {
      await mount({ entryId: 'e1', readingArrived: false })

      expect(latest?.settled).toBe(true)
    })

    it('Given the first fetch failing, should be settled', async () => {
      mocks.get.mockRejectedValue(new Error('offline'))
      await mount({ entryId: 'e1', readingArrived: false })

      expect(latest?.settled).toBe(true)
    })

    it.each([null, 'pending:abc'])('Given %s, which is never fetched, should be settled', async (entryId) => {
      await mount({ entryId, readingArrived: false })

      expect(latest?.settled).toBe(true)
    })
  })
})
