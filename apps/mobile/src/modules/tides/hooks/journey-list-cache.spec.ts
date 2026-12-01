import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Models } from '@tides/models'


vi.stubGlobal('__DEV__', false)

const mocks = vi.hoisted(() => ({
  journeyRead: vi.fn(() => null as Models.MoodEntry[] | null),
  journeyWrite: vi.fn((_value: Models.MoodEntry[]) => {}),
}))

vi.mock('../../../core/services/cache', () => ({
  journeyCache: {
    read: () => mocks.journeyRead(),
    write: (value: Models.MoodEntry[]) => mocks.journeyWrite(value),
  },
  getPersistedCacheUserId: () => null,
}))

vi.mock('expo-secure-store', () => ({
  isAvailableAsync: async () => true,
  getItemAsync: async () => null,
  setItemAsync: async () => {},
}))

vi.mock('../../../core/services/auth', () => ({
  authStore: {
    getState: () => ({ user: { id: 'u1' } }),
  },
}))

import {
  getQueryData,
  invalidateQueries,
  setQueryData,
  clearQueryStore,
} from '@tides/react-kit'
import {
  moodEntriesKey,
  prependJourneyEntry,
  readJourneyList,
  replaceJourneyEntry,
} from './journey-list-cache'

const JOURNEY_LIST_KEY = moodEntriesKey('u1')

const entry = (id: string, reflection = 'note'): Models.MoodEntry => ({
  id,
  userId: 'u1',
  intensity: 2,
  descriptor: 'steady',
  reflection,
  capturedAt: '2026-06-02T08:00:00.000Z',
  weather: null,
  moonPhase: { phase: 'full', illumination: 1 },
  createdAt: '2026-06-02T08:00:00.000Z',
  updatedAt: '2026-06-02T08:00:00.000Z',
})

describe('[journey-list-cache]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    clearQueryStore()
    mocks.journeyRead.mockReturnValue(null)
  })

  it('Given an offline create on a populated cached list, when prepended, should grow the list by one (pending at head) and keep it success', () => {
    setQueryData(JOURNEY_LIST_KEY, [entry('old-1'), entry('old-2')])

    prependJourneyEntry(entry('pending:new'))

    const list = getQueryData<Models.MoodEntry[]>(JOURNEY_LIST_KEY)
    expect(list).toHaveLength(3)
    expect(list?.[0]?.id).toBe('pending:new')
    expect(list?.map((e) => e.id)).toEqual(['pending:new', 'old-1', 'old-2'])
  })

  it('Given an offline create, when prepended, should write the new list through to journeyCache (survives restart)', () => {
    setQueryData(JOURNEY_LIST_KEY, [entry('old-1')])

    prependJourneyEntry(entry('pending:new'))

    expect(mocks.journeyWrite).toHaveBeenCalledTimes(1)
    expect(mocks.journeyWrite).toHaveBeenCalledWith([
      expect.objectContaining({ id: 'pending:new' }),
      expect.objectContaining({ id: 'old-1' }),
    ])
  })

  it('Given the live list was wiped by an invalidate, when reading, should fall back to the on-disk mirror', () => {
    setQueryData(JOURNEY_LIST_KEY, [entry('a')])
    invalidateQueries(JOURNEY_LIST_KEY)
    expect(getQueryData(JOURNEY_LIST_KEY)).toBeUndefined()
    mocks.journeyRead.mockReturnValue([entry('a'), entry('b')])

    expect(readJourneyList().map((e) => e.id)).toEqual(['a', 'b'])
  })

  it('Given an offline create after an invalidate, when prepended, should rebuild from the mirror and keep the list populated (never blank)', () => {
    invalidateQueries(JOURNEY_LIST_KEY)
    mocks.journeyRead.mockReturnValue([entry('cached-1'), entry('cached-2')])

    prependJourneyEntry(entry('pending:new'))

    const list = getQueryData<Models.MoodEntry[]>(JOURNEY_LIST_KEY)
    expect(list).toBeDefined()
    expect(list).toHaveLength(3)
    expect(list?.[0]?.id).toBe('pending:new')
  })

  it('Given a pending entry in the list, when reconcile replaces it, should swap in the real row in place', () => {
    setQueryData(JOURNEY_LIST_KEY, [entry('pending:x'), entry('older')])

    replaceJourneyEntry('pending:x', entry('real-x', 'synced'))

    const list = getQueryData<Models.MoodEntry[]>(JOURNEY_LIST_KEY)
    expect(list?.map((e) => e.id)).toEqual(['real-x', 'older'])
    expect(list?.[0]?.reflection).toBe('synced')
    expect(mocks.journeyWrite).toHaveBeenLastCalledWith([
      expect.objectContaining({ id: 'real-x' }),
      expect.objectContaining({ id: 'older' }),
    ])
  })

  it('Given a prepend of an id already present, when prepended again, should de-dupe (idempotent re-run)', () => {
    setQueryData(JOURNEY_LIST_KEY, [entry('pending:x'), entry('older')])

    prependJourneyEntry(entry('pending:x', 'edited'))

    const list = getQueryData<Models.MoodEntry[]>(JOURNEY_LIST_KEY)
    expect(list).toHaveLength(2)
    expect(list?.[0]).toEqual(expect.objectContaining({ id: 'pending:x', reflection: 'edited' }))
  })

  it('Given an offline edit of a pending entry, when replaced, should update it in place without moving it', () => {
    setQueryData(JOURNEY_LIST_KEY, [entry('a'), entry('pending:x'), entry('c')])

    replaceJourneyEntry('pending:x', entry('pending:x', 'edited-offline'))

    const list = getQueryData<Models.MoodEntry[]>(JOURNEY_LIST_KEY)
    expect(list?.map((e) => e.id)).toEqual(['a', 'pending:x', 'c'])
    expect(list?.[1]?.reflection).toBe('edited-offline')
  })
})
