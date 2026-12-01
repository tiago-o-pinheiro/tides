import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'
import { clearQueryStore, getQueryData, setQueryData } from '@tides/react-kit'

const mocks = vi.hoisted(() => ({
  userId: 'u1' as string | null,
  get: vi.fn(), delete: vi.fn(), put: vi.fn(), show: vi.fn(),
  now: new Date(2026, 9, 15, 12),
  active: true,
  labelListeners: new Set<() => void>(),
  savedLabels: [] as readonly string[],
  writeLabels: vi.fn(),
}))

vi.mock('../../../core/services/auth', () => ({
  apiClient: { get: mocks.get, delete: mocks.delete, put: mocks.put },
  useAuth: () => ({ user: mocks.userId === null ? null : { id: mocks.userId } }),
}))
vi.mock('../../../common/components/haze-host', () => ({ useHaze: () => ({ show: mocks.show }) }))
vi.mock('../../../core/services/cache', () => ({
  getPersistedCacheUserId: () => mocks.userId,
  droppedThreadLabelsCache: {
    isHydrated: () => true,
    whenHydrated: () => Promise.resolve(),
    read: () => mocks.savedLabels,
    subscribe: (listener: () => void) => {
      mocks.labelListeners.add(listener)
      return () => { mocks.labelListeners.delete(listener) }
    },
    write: (labels: readonly string[]) => {
      mocks.savedLabels = labels
      mocks.writeLabels(labels)
      for (const listener of mocks.labelListeners) listener()
    },
  },
}))
vi.mock('../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('./use-local-day-now', () => ({ useLocalDayNow: () => mocks.now }))
vi.mock('../../../common/components/ambient-motion/hooks/use-app-active', () => ({ useAppActive: () => mocks.active }))

import { useKeptThread } from './use-kept-thread'
import { useThreadChoice } from '../components/day-page/hooks/use-thread-choice'

const THREAD: Models.KeptThread = {
  id: 't/1', label: 'las actas', sourceEntryId: 'e1', chosenAt: '2026-10-14T20:00:00Z',
}
let api!: ReturnType<typeof useKeptThread>
let choice!: ReturnType<typeof useThreadChoice>
let tree: TestRenderer.ReactTestRenderer | undefined
const Probe = () => {
  api = useKeptThread()
  choice = useThreadChoice('e1')
  return null
}
const render = async () => {
  await act(async () => { tree = TestRenderer.create(createElement(Probe)) })
}

beforeEach(() => {
  clearQueryStore()
  mocks.userId = 'u1'
  mocks.active = true
  mocks.now = new Date(2026, 9, 15, 12)
  mocks.get.mockReset().mockResolvedValue(THREAD)
  mocks.delete.mockReset().mockResolvedValue(undefined)
  mocks.put.mockReset()
  mocks.show.mockReset()
  mocks.savedLabels = []
  mocks.writeLabels.mockReset()
})
afterEach(() => { act(() => tree?.unmount()) })

describe('[useKeptThread]', () => {
  it('mounts without a navigation container or mock and exposes only four values', async () => {
    await render()
    expect(mocks.get).toHaveBeenCalledWith('/threads/kept')
    expect(api.thread).toEqual(THREAD)
    expect(api.suppressedLabels).toEqual([THREAD.label])
    expect(Object.keys(api)).toHaveLength(4)
  })

  it('refetches only on a false-to-true foreground transition', async () => {
    await render()
    await act(async () => { tree!.update(createElement(Probe)) })
    expect(mocks.get).toHaveBeenCalledTimes(1)
    mocks.active = false
    await act(async () => { tree!.update(createElement(Probe)) })
    expect(mocks.get).toHaveBeenCalledTimes(1)
    mocks.get.mockResolvedValue(null)
    mocks.active = true
    await act(async () => { tree!.update(createElement(Probe)) })
    expect(api.thread).toBeNull()
    expect(mocks.get).toHaveBeenCalledTimes(2)
    await act(async () => { tree!.update(createElement(Probe)) })
    expect(mocks.get).toHaveBeenCalledTimes(2)
  })

  it('reacts to persisted labels changing without refetching the thread', async () => {
    mocks.get.mockResolvedValue(null)
    await render()
    act(() => {
      mocks.savedLabels = ['dropped elsewhere']
      for (const listener of mocks.labelListeners) listener()
    })
    expect(api.suppressedLabels).toEqual(['dropped elsewhere'])
    expect(mocks.get).toHaveBeenCalledTimes(1)
  })

  it('accepts an empty active slot', async () => {
    mocks.get.mockResolvedValue(null)
    await render()
    expect(api.thread).toBeNull()
    expect(api.suppressedLabels).toEqual([])
  })

  it('does not fetch or drop while signed out', async () => {
    mocks.userId = null
    await render()
    expect(mocks.get).not.toHaveBeenCalled()
    expect(await api.drop()).toBe(false)
    expect(mocks.delete).not.toHaveBeenCalled()
  })

  it('drops immediately, encodes the id, and keeps the dropped label suppressed', async () => {
    await render()
    let release!: () => void
    mocks.delete.mockReturnValue(new Promise<void>((resolve) => { release = resolve }))
    let done!: Promise<boolean>
    act(() => { done = api.drop() })
    expect(api.thread).toBeNull()
    expect(api.suppressedLabels).toContain(THREAD.label)
    expect(mocks.delete).toHaveBeenCalledWith('/threads/t%2F1')
    await act(async () => { release(); expect(await done).toBe(true) })
    expect(api.thread).toBeNull()
    expect(mocks.show).not.toHaveBeenCalled()
    expect(mocks.writeLabels).toHaveBeenCalledWith([THREAD.label])
  })

  it('reverts a failed drop and shows the Today haze', async () => {
    await render()
    mocks.delete.mockRejectedValue(new Error('offline'))
    await act(async () => { expect(await api.drop()).toBe(false) })
    expect(api.thread).toEqual(THREAD)
    expect(api.suppressedLabels).toEqual([THREAD.label])
    expect(mocks.savedLabels).toEqual([])
    expect(mocks.show).toHaveBeenCalledWith({
      message: 'today.thread.failed.haze', tone: 'unmet', dedupeKey: 'today.thread.failed',
    })
  })

  it('does not let an older GET undo an optimistic drop', async () => {
    setQueryData(['kept-thread', 'u1'], THREAD)
    let release!: (thread: Models.KeptThread) => void
    mocks.get.mockReturnValue(new Promise((resolve) => { release = resolve }))
    await render()
    mocks.active = false
    await act(async () => { tree!.update(createElement(Probe)) })
    mocks.active = true
    await act(async () => { tree!.update(createElement(Probe)) })
    await act(async () => { await api.drop(); release(THREAD) })
    expect(api.thread).toBeNull()
  })

  it('keeps the thread hidden if another view refetches while DELETE is in flight', async () => {
    await render()
    let release!: () => void
    mocks.delete.mockReturnValue(new Promise<void>((resolve) => { release = resolve }))
    let done!: Promise<boolean>
    act(() => { done = api.drop() })
    mocks.active = false
    await act(async () => { tree!.update(createElement(Probe)) })
    mocks.active = true
    await act(async () => { tree!.update(createElement(Probe)) })
    expect(api.thread).toBeNull()
    await act(async () => { release(); await done })
    expect(api.thread).toBeNull()
  })

  it('does not overwrite a replacement kept while a failed drop was in flight', async () => {
    await render()
    let reject!: (error: Error) => void
    mocks.delete.mockReturnValue(new Promise<void>((_resolve, fail) => { reject = fail }))
    let done!: Promise<boolean>
    act(() => { done = api.drop() })
    const replacement = { ...THREAD, id: 't2', label: 'otra cosa' }
    await act(async () => {
      setQueryData(['kept-thread', 'u1'], replacement)
      reject(new Error('offline'))
      await done
    })
    expect(api.thread).toEqual(replacement)
  })

  it('refetches the exact active query when the day page keeps a thread', async () => {
    mocks.get.mockResolvedValueOnce(null).mockResolvedValueOnce(THREAD)
    mocks.put.mockResolvedValue({ label: THREAD.label, state: 'kept', threadId: THREAD.id })
    await render()
    expect(api.thread).toBeNull()
    await act(async () => { expect(await choice.keep()).toBe(true) })
    expect(api.thread).toEqual(THREAD)
    expect(mocks.get).toHaveBeenCalledTimes(2)
  })

  it('refreshes at local midnight so expired or resumed threads can leave the display', async () => {
    await render()
    mocks.now = new Date(2026, 9, 16)
    mocks.get.mockResolvedValue(null)
    await act(async () => { tree!.update(createElement(Probe)) })
    expect(api.thread).toBeNull()
    expect(mocks.get).toHaveBeenCalledTimes(2)
  })

  it('restores dropped labels on a new client session without changing the active-thread wire', async () => {
    mocks.get.mockResolvedValue(null)
    mocks.savedLabels = ['a previously dropped thread']
    await render()
    expect(api.suppressedLabels).toEqual(['a previously dropped thread'])
    expect(api.thread).toBeNull()
    expect(api.isLoading).toBe(false)
  })
  it('preserves a newer kept choice when the previous thread finishes dropping', async () => {
    mocks.get.mockResolvedValue(THREAD)
    await render()
    let release!: () => void
    mocks.delete.mockReturnValue(new Promise<void>((resolve) => { release = resolve }))
    let done!: Promise<boolean>
    act(() => { done = api.drop() })
    const replacement = { ...THREAD, id: 'replacement', sourceEntryId: 'another' }
    act(() => setQueryData(['kept-thread', 'u1'], replacement))
    await act(async () => { release(); await done })
    expect(api.thread).toEqual(replacement)
  })

})
