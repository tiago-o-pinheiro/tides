import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  locale: 'en' as 'en' | 'es' | 'pt-br',
  setQueryData: vi.fn(),
  get: vi.fn(),
  refetch: vi.fn(),
  query: {
    data: undefined as Models.MoodEntry[] | undefined,
    isLoading: false,
    isError: false,
    isSuccess: true,
    refetch: undefined as unknown,
  },
  appActive: true,
  cached: [] as Models.MoodEntry[],
}))

vi.mock('@tides/react-kit', () => ({ useQuery: () => mocks.query, setQueryData: mocks.setQueryData }))
vi.mock('../../language', () => ({ useLanguage: () => ({ language: mocks.locale }) }))
vi.mock('../../language/active-language', () => ({ getActiveLanguage: () => mocks.locale }))
vi.mock('../../../core/services/auth', () => ({
  apiClient: { get: mocks.get },
  useAuth: () => ({ user: { id: 'u1' } }),
}))
vi.mock('../../../core/services/cache', () => ({
  journeyCache: {
    read: () => mocks.cached,
    isHydrated: () => true,
    whenHydrated: () => Promise.resolve(),
  },
}))
vi.mock('../../../common/components/ambient-motion/hooks/use-app-active', () => ({
  useAppActive: () => mocks.appActive,
}))
vi.mock('./journey-list-cache', () => ({
  moodEntriesKey: (userId: string) => ['mood-entries', userId],
  persistJourneyEntries: vi.fn(),
}))

import { signalInsightReconcile } from './insight-reconcile-signal'
import { mergeJourneyArchive, useDiaryEntries } from './use-diary-entries'
import { JOURNEY_PAGE_SIZE } from './journey-pages'

const entry = (index: number, title: string | null = null): Models.MoodEntry => ({
  id: `entry-${index}`,
  userId: 'u1',
  intensity: 2,
  moodSlot: 2,
  descriptor: 'Even',
  reflection: 'words',
  capturedAt: new Date(2026, 9, 30 - index, 9).toISOString(),
  createdAt: new Date(2026, 9, 30 - index, 9).toISOString(),
  updatedAt: new Date(2026, 9, 30 - index, 9).toISOString(),
  ...(title === null ? {} : { diaryCard: { localDayKey: null, title, labels: [] } }),
})

const page = (from: number, count = JOURNEY_PAGE_SIZE, title: string | null = null) =>
  Array.from({ length: count }, (_, index) => entry(from + index, index === 0 ? title : null))

const mounted: TestRenderer.ReactTestRenderer[] = []

const mount = (active = true) => {
  let result!: ReturnType<typeof useDiaryEntries>
  const Probe = ({ isActive }: { isActive: boolean }) => {
    result = useDiaryEntries(isActive)
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { isActive: active }))
  })
  mounted.push(renderer)
  return {
    result: () => result,
    rerender: (isActive = active) =>
      act(() => {
        renderer.update(createElement(Probe, { isActive }))
      }),
  }
}

describe('[useDiaryEntries]', () => {
  afterEach(() => {
    for (const renderer of mounted.splice(0)) act(() => renderer.unmount())
  })

  beforeEach(() => {
    mocks.locale = 'en'
    mocks.setQueryData.mockReset()
    mocks.setQueryData.mockImplementation((_key, data) => { mocks.query.data = data })
    mocks.get.mockReset()
    mocks.refetch.mockReset()
    mocks.query.refetch = mocks.refetch
    mocks.query.data = page(0)
    mocks.query.isLoading = false
    mocks.query.isSuccess = true
    mocks.appActive = true
    mocks.cached = []
  })

  it('settles an empty first day page so a dream-only archive can page dreams', () => {
    mocks.query.data = []
    const diary = mount()
    expect(diary.result().paging.hasNextPage).toBe(false)
    expect(diary.result().entries).toEqual([])
  })

  it('refreshes translated cards through the cached archive tail after the selected language changes', async () => {
    mocks.cached = page(0, JOURNEY_PAGE_SIZE + 4, 'English')
    const diary = mount()
    mocks.get.mockResolvedValueOnce(page(0, JOURNEY_PAGE_SIZE, 'Español')).mockResolvedValueOnce(page(JOURNEY_PAGE_SIZE, 4, 'Português'))
    mocks.locale = 'es'
    await act(async () => diary.rerender())
    expect(mocks.get).toHaveBeenNthCalledWith(1, `/mood-entries?limit=${JOURNEY_PAGE_SIZE}&withDiaryCards=true&withCaptureHour=true&locale=es`)
    expect(mocks.get).toHaveBeenNthCalledWith(2, `/mood-entries?limit=${JOURNEY_PAGE_SIZE}&withDiaryCards=true&withCaptureHour=true&locale=es&cursor=entry-${JOURNEY_PAGE_SIZE - 1}`)
    expect(diary.result().entries[JOURNEY_PAGE_SIZE]?.diaryCard?.title).toBe('Português')
    expect(mocks.setQueryData).toHaveBeenCalledWith(['mood-entries', 'u1'], expect.arrayContaining([expect.objectContaining({ diaryCard: expect.objectContaining({ title: 'Español' }) })]))
  })

  it('Given the first page, should expose it without any request of its own per row', () => {
    const diary = mount()

    expect(diary.result().entries).toHaveLength(JOURNEY_PAGE_SIZE)
    expect(mocks.get).not.toHaveBeenCalled()
  })

  it('Given the next page requested, should ask once for the diary cards after the last id and append', async () => {
    mocks.get.mockResolvedValue(page(JOURNEY_PAGE_SIZE, 4))
    const diary = mount()

    await act(async () => diary.result().paging.loadNextPage())

    expect(mocks.get).toHaveBeenCalledTimes(1)
    expect(mocks.get).toHaveBeenCalledWith(
      `/mood-entries?limit=${JOURNEY_PAGE_SIZE}&withDiaryCards=true&withCaptureHour=true&locale=en&cursor=entry-${JOURNEY_PAGE_SIZE - 1}`,
    )
    expect(diary.result().entries).toHaveLength(JOURNEY_PAGE_SIZE + 4)
    expect(diary.result().paging.hasNextPage).toBe(false)
  })

  it('Given the next page failing, should keep the rows shown, flag the failure and not retry on its own', async () => {
    mocks.get.mockRejectedValueOnce(new Error('offline'))
    const diary = mount()

    await act(async () => diary.result().paging.loadNextPage())

    expect(diary.result().entries).toHaveLength(JOURNEY_PAGE_SIZE)
    expect(diary.result().paging.nextPageFailed).toBe(true)
    expect(diary.result().paging.hasNextPage).toBe(true)
    expect(diary.result().paging.isFetchingNextPage).toBe(false)

    await act(async () => diary.result().paging.loadNextPage())
    expect(mocks.get).toHaveBeenCalledTimes(1)
  })

  it('Given a failed next page, should retry on request, clear the failure and append', async () => {
    mocks.get.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(page(JOURNEY_PAGE_SIZE, 4))
    const diary = mount()
    await act(async () => diary.result().paging.loadNextPage())

    await act(async () => diary.result().paging.retryNextPage())

    expect(mocks.get).toHaveBeenCalledTimes(2)
    expect(diary.result().paging.nextPageFailed).toBe(false)
    expect(diary.result().entries).toHaveLength(JOURNEY_PAGE_SIZE + 4)
  })

  it('Given a successful page, should never flag a failure', async () => {
    mocks.get.mockResolvedValue(page(JOURNEY_PAGE_SIZE, 4))
    const diary = mount()
    await act(async () => diary.result().paging.loadNextPage())
    expect(diary.result().paging.nextPageFailed).toBe(false)
  })

  it('Given a title arriving on the first page after later pages loaded, should update that card and keep every loaded page in order', async () => {
    mocks.get.mockResolvedValue(page(JOURNEY_PAGE_SIZE, 4))
    const diary = mount()
    await act(async () => diary.result().paging.loadNextPage())
    const idsBefore = diary.result().entries.map((item) => item.id)

    mocks.query.data = page(0, JOURNEY_PAGE_SIZE, 'A title')
    diary.rerender()

    expect(diary.result().entries.map((item) => item.id)).toEqual(idsBefore)
    expect(diary.result().entries[0]!.diaryCard?.title).toBe('A title')
  })

  it('Given an insight reconciling, should refetch the first page to pick up the title', () => {
    mount()
    mocks.refetch.mockClear()

    act(() => signalInsightReconcile('entry-0'))

    expect(mocks.refetch).toHaveBeenCalledTimes(1)
  })

  it('Given the app returning to the foreground, should refetch once, and not on first mount', () => {
    mocks.appActive = false
    const diary = mount()
    mocks.refetch.mockClear()

    mocks.appActive = true
    diary.rerender()

    expect(mocks.refetch).toHaveBeenCalledTimes(1)
  })

  it('Given cached older rows without a diary card, should keep them below the fresh page', () => {
    const cachedOld = { ...entry(40), reflection: 'older words' }
    mocks.cached = [...page(0), cachedOld]

    expect(mergeJourneyArchive(page(0), mocks.cached).map((item) => item.id).pop()).toBe('entry-40')
  })

  it('Given the language changes while the next page is in flight, should not report a paging failure', async () => {
    let resolveNext!: (rows: Models.MoodEntry[]) => void
    mocks.get.mockImplementationOnce(() => new Promise<Models.MoodEntry[]>((resolve) => { resolveNext = resolve }))
    mocks.get.mockResolvedValue(page(0, JOURNEY_PAGE_SIZE))
    const diary = mount()
    act(() => diary.result().paging.loadNextPage())
    mocks.locale = 'es'
    await act(async () => diary.rerender())
    await act(async () => resolveNext(page(JOURNEY_PAGE_SIZE, 4)))
    expect(diary.result().paging.nextPageFailed).toBe(false)
  })

  it('Given a failed first load, should refetch the first page on retry, keep cached entries and show them again on success', async () => {
    mocks.query.isError = true
    mocks.query.isSuccess = false
    mocks.query.data = page(0, 5)
    const diary = mount()
    expect(diary.result().isError).toBe(true)
    expect(diary.result().entries).toHaveLength(5)
    mocks.refetch.mockClear()
    mocks.refetch.mockResolvedValueOnce(undefined)

    await act(async () => diary.result().paging.retryFirstPage())

    expect(mocks.refetch).toHaveBeenCalledTimes(1)
    expect(diary.result().entries).toHaveLength(5)
    mocks.query.isError = false
    mocks.query.isSuccess = true
    mocks.query.data = page(0, 8)
    diary.rerender()
    expect(diary.result().isError).toBe(false)
    expect(diary.result().entries).toHaveLength(8)
  })

  it('Given a double tap on retry, should refetch once until the first attempt settles', async () => {
    const diary = mount()
    mocks.refetch.mockClear()
    let settle!: () => void
    mocks.refetch.mockReturnValueOnce(new Promise<void>((resolve) => { settle = resolve }))

    act(() => {
      diary.result().paging.retryFirstPage()
      diary.result().paging.retryFirstPage()
    })
    expect(mocks.refetch).toHaveBeenCalledTimes(1)

    await act(async () => settle())
    mocks.refetch.mockResolvedValueOnce(undefined)
    await act(async () => diary.result().paging.retryFirstPage())
    expect(mocks.refetch).toHaveBeenCalledTimes(2)
  })
})
