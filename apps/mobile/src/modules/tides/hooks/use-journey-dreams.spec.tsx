import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { clearQueryStore } from '@tides/react-kit'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  disk: null as Models.DreamEntry[] | null,
  userId: 'u1' as string | null,
  session: new AbortController(),
  appActive: true,
}))

vi.mock('../../../core/services/auth', () => ({
  apiClient: { get: mocks.get },
  authStore: { getState: () => ({ user: mocks.userId ? { id: mocks.userId } : null }), getSessionSignal: () => mocks.session.signal },
}))
vi.mock('../../../core/services/cache', () => ({
  dreamsCache: {
    read: () => mocks.disk,
    write: (next: Models.DreamEntry[]) => {
      mocks.disk = next
    },
  },
}))

vi.mock('../../../common/components/ambient-motion/hooks/use-app-active', () => ({ useAppActive: () => mocks.appActive }))

import { dreamCursorAfter } from './dream-cursor'
import { DREAM_PAGE_SIZE, useJourneyDreams } from './use-journey-dreams'

const dream = (localDayKey: string): Models.DreamEntry => ({
  id: `dream-${localDayKey}`,
  userId: 'u1',
  localDayKey,
  capturedAt: `${localDayKey}T07:00:00.000Z`,
  moodSlot: 2,
  descriptor: 'restless',
  text: 'a field',
  createdAt: `${localDayKey}T07:00:01.000Z`,
  updatedAt: `${localDayKey}T07:00:01.000Z`,
})

type Args = Parameters<typeof useJourneyDreams>[0]

const mounted: TestRenderer.ReactTestRenderer[] = []
afterEach(() => { act(() => mounted.splice(0).forEach((tree) => tree.unmount())) })

const harness = (initial: Args) => {
  let result!: ReturnType<typeof useJourneyDreams>
  const Probe = (props: Args) => {
    result = useJourneyDreams(props)
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, initial))
  })
  mounted.push(renderer)
  return {
    ids: () => result.dreams.map((entry) => entry.id),
    hasMore: () => result.hasMore,
    loadMore: () => act(async () => result.loadMore()),
    update: async (props: Args) => {
      await act(async () => {
        renderer.update(createElement(Probe, props))
      })
    },
  }
}

const flush = () => act(async () => {})

const on: Args = { userId: 'u1', enabled: true, fetchEnabled: true, oldestShownDayKey: null, ready: true }

const fullPage = (): Models.DreamEntry[] =>
  Array.from({ length: DREAM_PAGE_SIZE }, (_, index) =>
    dream(`2026-09-${String(30 - index).padStart(2, '0')}`),
  )

describe('[useJourneyDreams]', () => {
  beforeEach(() => {
    clearQueryStore()
    mocks.userId = 'u1'
    mocks.session = new AbortController()
    mocks.appActive = true
    mocks.disk = null
    mocks.get.mockReset()
  })

  it('drops a late archive response after the account session ends before any cache write', async () => {
    let resolve!: (page: Models.DreamEntry[]) => void
    mocks.get.mockReturnValue(new Promise<Models.DreamEntry[]>((done) => { resolve = done }))
    const journey = harness(on)
    mocks.session.abort()
    mocks.userId = 'u2'
    mocks.session = new AbortController()
    await journey.update({ ...on, userId: 'u2', fetchEnabled: false })
    await act(async () => resolve([dream('2026-10-01')]))
    expect(mocks.disk).toBeNull()
    expect(journey.ids()).toEqual([])
  })

  it('allows an explicit retry after the first page fails', async () => {
    mocks.get.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([dream('2026-10-01')])
    const journey = harness(on)
    await flush()
    await journey.loadMore()
    expect(mocks.get).toHaveBeenCalledTimes(2)
    expect(journey.ids()).toEqual(['dream-2026-10-01'])
  })

  it('retries a failed first page on return to foreground without looping', async () => {
    mocks.get.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([dream('2026-10-01')])
    const journey = harness(on)
    await flush()
    mocks.appActive = false
    await journey.update(on)
    mocks.appActive = true
    await journey.update(on)
    await flush()
    expect(mocks.get).toHaveBeenCalledTimes(2)
    expect(journey.ids()).toEqual(['dream-2026-10-01'])
  })

  it('Given the first load, should ask for one labelled page of at most 30, never a year window', async () => {
    mocks.get.mockResolvedValue([dream('2026-10-08')])

    const journey = harness({ ...on, oldestShownDayKey: '2026-09-20' })
    await flush()

    expect(mocks.get).toHaveBeenCalledTimes(1)
    expect(mocks.get).toHaveBeenCalledWith('/dreams', { params: { withLabels: true, limit: DREAM_PAGE_SIZE } })
    expect(journey.ids()).toEqual(['dream-2026-10-08'])
    expect(journey.hasMore()).toBe(false)
  })

  it('Given a full page that still reaches above the oldest moment shown, should keep paging by cursor', async () => {
    const first = fullPage()
    mocks.get.mockResolvedValueOnce(first).mockResolvedValueOnce([dream('2026-08-30')])

    const journey = harness({ ...on, oldestShownDayKey: '2026-08-01' })
    await flush()

    expect(mocks.get).toHaveBeenCalledTimes(2)
    expect(mocks.get).toHaveBeenLastCalledWith('/dreams', {
      params: { withLabels: true, limit: DREAM_PAGE_SIZE, cursor: dreamCursorAfter('u1', first[first.length - 1]!) },
    })
    expect(journey.ids()).toContain('dream-2026-08-30')
  })

  it('Given the diary has no further pages, should load a single dream page and the rest only on demand', async () => {
    mocks.get.mockResolvedValueOnce(fullPage()).mockResolvedValueOnce([dream('2025-01-01')])

    const journey = harness(on)
    await flush()

    expect(mocks.get).toHaveBeenCalledTimes(1)
    expect(journey.hasMore()).toBe(true)

    await journey.loadMore()

    expect(mocks.get).toHaveBeenCalledTimes(2)
    expect(journey.ids()).toContain('dream-2025-01-01')
    expect(journey.hasMore()).toBe(false)
  })

  it('Given a build without dreams, should neither fetch nor show any', async () => {
    mocks.disk = [dream('2026-10-01')]

    const journey = harness({ ...on, enabled: false, fetchEnabled: false })
    await flush()

    expect(mocks.get).not.toHaveBeenCalled()
    expect(journey.ids()).toEqual([])
  })

  it('Given a platform with dreams but the journal never turned on, should not ask the server', async () => {
    const journey = harness({ ...on, fetchEnabled: false })
    await flush()

    expect(mocks.get).not.toHaveBeenCalled()
    expect(journey.ids()).toEqual([])
  })

  it('Given the journal is turned off, should still show the dreams kept on the device without asking', async () => {
    mocks.disk = [dream('2026-10-01')]

    const journey = harness({ ...on, fetchEnabled: false })
    await flush()

    expect(mocks.get).not.toHaveBeenCalled()
    expect(journey.ids()).toEqual(['dream-2026-10-01'])
  })

  it('Given the journal is turned on after a quiet start, should fetch and show the dreams', async () => {
    mocks.get.mockResolvedValue([dream('2026-10-08')])

    const journey = harness({ ...on, fetchEnabled: false })
    await flush()
    await journey.update(on)
    await flush()

    expect(mocks.get).toHaveBeenCalledTimes(1)
    expect(journey.ids()).toEqual(['dream-2026-10-08'])
  })

  it('Given the first page of moments still loading, should wait before asking', async () => {
    harness({ ...on, ready: false })
    await flush()

    expect(mocks.get).not.toHaveBeenCalled()
  })

  it('Given a cold start offline, should show the dreams kept on the device and not retry in a loop', async () => {
    mocks.disk = [dream('2026-10-01')]
    mocks.get.mockRejectedValue(new Error('offline'))

    const journey = harness(on)
    await flush()
    await flush()

    expect(mocks.get).toHaveBeenCalledTimes(1)
    expect(journey.ids()).toEqual(['dream-2026-10-01'])
  })
})
