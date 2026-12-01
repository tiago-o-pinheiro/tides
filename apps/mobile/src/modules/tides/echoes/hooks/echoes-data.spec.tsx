import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearQueryStore, setQueryData } from '@tides/react-kit'
import { type Models } from '@tides/models'

const env = vi.hoisted(() => ({
  get: vi.fn(), active: true, userId: 'u1' as string | null,
  savedOverview: null as Models.EchoesOverview | null,
  savedThreads: null as Models.OpenThreads | null,
  writeOverview: vi.fn(), writeThreads: vi.fn(), owner: 'u1', viewActive: true,
}))
vi.mock('../../../../core/services/auth', () => ({
  apiClient: { get: env.get },
  useAuth: () => ({ user: env.userId === null ? null : { id: env.userId } }),
}))
vi.mock('../../../../common/components/ambient-motion/hooks/use-app-active', () => ({ useAppActive: () => env.active }))
vi.mock('../../../../core/services/cache', async () => {
  const { seedQueryData, getQueryData } = await import('@tides/react-kit')
  const cache = (read: () => unknown, write: (data: unknown) => void) => ({
    whenHydrated: () => Promise.resolve(), write,
    seedQuery: (key: readonly string[]) => {
      const data = read()
      if (data !== null && getQueryData(key) === undefined) seedQueryData(key, data)
    },
  })
  return {
    getPersistedCacheUserId: () => env.owner,
    echoesOverviewCache: cache(() => env.savedOverview, env.writeOverview),
    openThreadsCache: cache(() => env.savedThreads, env.writeThreads),
  }
})
import { useEchoesOverview } from './use-echoes-overview'
import { useOpenThreads } from './use-open-threads'
import { invalidateEchoes } from './echoes-query-keys'

const overview: Models.EchoesOverview = { themes: [], people: [], places: [], firstDayKey: '2026-10-01' }
const threads: Models.OpenThreads = { items: [], nextCursor: null }
let data!: ReturnType<typeof useEchoesOverview>
let open!: ReturnType<typeof useOpenThreads>
let tree: TestRenderer.ReactTestRenderer | null = null
const Probe = () => { data = useEchoesOverview(env.viewActive); open = useOpenThreads(env.viewActive); return null }
const mount = async () => { await act(async () => { tree = TestRenderer.create(createElement(Probe)) }) }
const update = async () => { await act(async () => { tree!.update(createElement(Probe)) }) }

beforeEach(() => {
  clearQueryStore(); env.get.mockReset(); env.active = true; env.viewActive = true; env.userId = 'u1'; env.owner = 'u1'
  env.savedOverview = null; env.savedThreads = null
  env.writeOverview.mockClear(); env.writeThreads.mockClear()
  env.get.mockImplementation(async (path: string) => path === '/echoes/overview' ? overview : threads)
})
afterEach(() => { act(() => tree?.unmount()); tree = null })

describe('M2 bounded Ecos data', () => {
  it('reports isError from both hooks when their fetch fails and keeps null data', async () => {
    env.get.mockRejectedValue(new Error('offline'))
    await mount()
    expect(data.isError).toBe(true); expect(open.isError).toBe(true)
    expect(data.overview).toBeNull(); expect(open.threads).toBeNull()
  })
  it('uses only the overview and the bounded open-thread route, never the archive', async () => {
    await mount()
    expect(env.get.mock.calls).toEqual([['/echoes/overview'], ['/threads/open?limit=2']])
    expect(data.overview).toEqual(overview); expect(open.threads).toEqual(threads)
  })
  it('refreshes both on foreground without a navigation container', async () => {
    await mount(); env.active = false; await update()
    expect(env.get).toHaveBeenCalledTimes(2)
    env.active = true; await update()
    expect(env.get).toHaveBeenCalledTimes(4)
  })
  it('retains both successful reads during an offline foreground refresh', async () => {
    await mount(); env.get.mockRejectedValue(new Error('offline'))
    env.active = false; await update(); env.active = true; await update()
    expect(data.overview).toEqual(overview); expect(open.threads).toEqual(threads)
  })
  it('keeps content during invalidation and a failed refetch', async () => {
    await mount(); env.get.mockRejectedValue(new Error('offline'))
    await act(async () => invalidateEchoes('u1'))
    expect(data.overview).toEqual(overview); expect(open.threads).toEqual(threads)
  })
  it('restores persisted content when opening offline', async () => {
    env.savedOverview = overview; env.savedThreads = threads
    env.get.mockRejectedValue(new Error('offline')); await mount()
    expect(data.overview).toEqual(overview); expect(open.threads).toEqual(threads)
  })
  it('writes successful data to the encrypted cache lifecycle', async () => {
    await mount()
    expect(env.writeOverview).toHaveBeenCalledWith(overview)
    expect(env.writeThreads).toHaveBeenCalledWith(threads)
  })
  it('never shows the previous account or its persisted content', async () => {
    await mount(); env.userId = 'u2'; env.get.mockRejectedValue(new Error('offline'))
    env.savedOverview = overview; env.savedThreads = threads; await update()
    expect(data.overview).toBeNull(); expect(open.threads).toBeNull()
    env.userId = null; await update()
    expect(data.overview).toBeNull(); expect(open.threads).toBeNull()
  })
  it('refreshes both successful reads when Ecos remounts without backgrounding', async () => {
    await mount()
    act(() => tree!.unmount())
    const fresh: Models.EchoesOverview = { ...overview, people: [{ labelId: 'new', kind: 'person', key: 'Marta', display: 'Marta' }] }
    env.get.mockImplementation(async (path: string) => path === '/echoes/overview' ? fresh : threads)
    await mount()
    expect(env.get).toHaveBeenCalledTimes(4)
    expect(data.overview?.people).toEqual(fresh.people)
  })
  it('refreshes both reads when Ecos becomes the active root again', async () => {
    await mount()
    env.viewActive = false; await update()
    expect(env.get).toHaveBeenCalledTimes(2)
    env.viewActive = true; await update()
    expect(env.get).toHaveBeenCalledTimes(4)
  })
  it('does not fetch without an account', async () => {
    env.userId = null; await mount(); expect(env.get).not.toHaveBeenCalled()
  })
  it('refreshes already cached reads after a foreground transition', async () => {
    setQueryData(['echoes-overview', 'u1'], overview); setQueryData(['open-threads', 'u1'], threads)
    await mount(); expect(env.get).toHaveBeenCalledTimes(2)
    env.active = false; await update(); env.active = true; await update()
    expect(env.get).toHaveBeenCalledTimes(4)
  })
})
