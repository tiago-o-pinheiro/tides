import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Models } from '@tides/models'

const store = vi.hoisted(() => ({ items: new Map<string, string>() }))
const signedInAs = vi.hoisted(() => ({ userId: null as string | null }))

vi.mock('expo-secure-store', () => ({
  isAvailableAsync: async () => true,
  getItemAsync: async (key: string) => store.items.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => {
    store.items.set(key, value)
  },
  deleteItemAsync: async (key: string) => {
    store.items.delete(key)
  },
}))

vi.mock('../../../core/services/auth/auth-store', () => ({
  authStore: {
    getState: () => ({
      user: signedInAs.userId ? { id: signedInAs.userId } : null,
    }),
  },
}))

import {
  clearTodayEntryCache,
  hydrateTodayEntryCache,
  readTodayEntryCache,
  readTodayPlaceCache,
  writeTodayEntryCache,
  writeTodayPlaceCache,
} from './use-today-entry-cache'

const TODAY = '2026-08-03T00:00:00.000Z'
const YESTERDAY = '2026-08-02T00:00:00.000Z'
const USER = 'user-1'
const OTHER_USER = 'user-2'

const entry: Models.MoodEntry = {
  id: 'entry-1',
  userId: USER,
  intensity: 3,
  moodSlot: 2,
  descriptor: 'sereno',
  reflection: 'a quiet day',
  capturedAt: TODAY,
  createdAt: TODAY,
  updatedAt: TODAY,
  moonPhase: { phase: 'full' },
}

const flushWrites = async (): Promise<void> => {
  await Promise.resolve()
  await Promise.resolve()
  await Promise.resolve()
}

beforeEach(async () => {
  store.items.clear()
  signedInAs.userId = USER
  clearTodayEntryCache()
  await hydrateTodayEntryCache()
})

describe('[today place cache]', () => {
  it('Given a place recorded today, should read it back for the same day and user', () => {
    writeTodayPlaceCache(TODAY, USER, {
      label: 'Palma',
      source: 'live',
      freshness: 'fresh',
    })

    expect(readTodayPlaceCache(TODAY, USER)).toEqual({
      label: 'Palma',
      source: 'live',
      freshness: 'fresh',
    })
  })

  it('Given a place recorded on a previous day, should read nothing today', () => {
    writeTodayPlaceCache(YESTERDAY, USER, {
      label: 'Palma',
      source: 'live',
      freshness: 'fresh',
    })

    expect(readTodayPlaceCache(TODAY, USER)).toBeNull()
  })

  it('Given a place recorded by another account, should read nothing', () => {
    writeTodayPlaceCache(TODAY, OTHER_USER, {
      label: 'Palma',
      source: 'live',
      freshness: 'fresh',
    })

    expect(readTodayPlaceCache(TODAY, USER)).toBeNull()
  })

  it('Given no signed-in user, should read nothing', () => {
    writeTodayPlaceCache(TODAY, USER, {
      label: 'Palma',
      source: 'live',
      freshness: 'fresh',
    })

    expect(readTodayPlaceCache(TODAY, null)).toBeNull()
  })

  it('Given no place was ever recorded, should read nothing', () => {
    writeTodayEntryCache(TODAY, entry)

    expect(readTodayPlaceCache(TODAY, USER)).toBeNull()
  })

  it("Given the entry cache is written after the place, should keep the day's place", () => {
    writeTodayPlaceCache(TODAY, USER, {
      label: 'Palma',
      source: 'live',
      freshness: 'fresh',
    })
    writeTodayEntryCache(TODAY, entry)

    expect(readTodayPlaceCache(TODAY, USER)).toEqual({
      label: 'Palma',
      source: 'live',
      freshness: 'fresh',
    })
    expect(readTodayEntryCache(TODAY, USER)?.id).toBe('entry-1')
  })

  it("Given the entry cache rolls over to a new day, should drop the previous day's place", () => {
    writeTodayPlaceCache(YESTERDAY, USER, {
      label: 'Palma',
      source: 'live',
      freshness: 'fresh',
    })
    writeTodayEntryCache(TODAY, entry)

    expect(readTodayPlaceCache(TODAY, USER)).toBeNull()
    expect(readTodayPlaceCache(YESTERDAY, USER)).toBeNull()
  })

  it('Given the server reports no entry today, should drop the place with it', () => {
    writeTodayPlaceCache(TODAY, USER, {
      label: 'Palma',
      source: 'live',
      freshness: 'fresh',
    })
    writeTodayEntryCache(TODAY, null)

    expect(readTodayPlaceCache(TODAY, USER)).toBeNull()
  })

  it('Given a cold reopen later the same day, should read the persisted place rather than nothing', async () => {
    writeTodayPlaceCache(TODAY, USER, {
      label: 'Palma',
      source: 'saved',
      freshness: 'stale',
    })
    writeTodayEntryCache(TODAY, entry)
    await flushWrites()

    vi.resetModules()
    const reopened = await import('./use-today-entry-cache')
    await reopened.hydrateTodayEntryCache()

    expect(reopened.readTodayPlaceCache(TODAY, USER)).toEqual({
      label: 'Palma',
      source: 'saved',
      freshness: 'stale',
    })
    expect(reopened.readTodayEntryCache(TODAY, USER)?.id).toBe('entry-1')
  })

  it('Given a record persisted before entry-level user scoping shipped, should read no entry rather than the wrong account', async () => {
    store.items.set(
      'tides.todayEntry.v1',
      JSON.stringify({ rangeFrom: TODAY, entry }),
    )

    vi.resetModules()
    const reopened = await import('./use-today-entry-cache')
    await reopened.hydrateTodayEntryCache()

    expect(reopened.readTodayPlaceCache(TODAY, USER)).toBeNull()
    expect(reopened.readTodayEntryCache(TODAY, USER)).toBeNull()
  })

  it('Given a live place persisted before freshness was recorded, should read it as stale so the line stays correctable', async () => {
    store.items.set(
      'tides.todayEntry.v1',
      JSON.stringify({
        rangeFrom: TODAY,
        entry,
        place: { label: 'Palma', source: 'live', userId: USER },
      }),
    )

    vi.resetModules()
    const reopened = await import('./use-today-entry-cache')
    await reopened.hydrateTodayEntryCache()

    expect(reopened.readTodayPlaceCache(TODAY, USER)).toEqual({
      label: 'Palma',
      source: 'live',
      freshness: 'stale',
    })
  })

  it('Given a place record with an unreadable freshness, should read it as stale rather than final', async () => {
    store.items.set(
      'tides.todayEntry.v1',
      JSON.stringify({
        rangeFrom: TODAY,
        entry,
        place: { label: 'Palma', source: 'live', freshness: 'recent', userId: USER },
      }),
    )

    vi.resetModules()
    const reopened = await import('./use-today-entry-cache')
    await reopened.hydrateTodayEntryCache()

    expect(reopened.readTodayPlaceCache(TODAY, USER)?.freshness).toBe('stale')
  })

  it('Given a corrupt place record, should read no place rather than a wrong one', async () => {
    store.items.set(
      'tides.todayEntry.v1',
      JSON.stringify({
        rangeFrom: TODAY,
        entry,
        place: { label: 'Palma', source: 'guessed', userId: USER },
      }),
    )

    vi.resetModules()
    const reopened = await import('./use-today-entry-cache')
    await reopened.hydrateTodayEntryCache()

    expect(reopened.readTodayPlaceCache(TODAY, USER)).toBeNull()
  })

  it('Given sign-out clears the cache, should read no place afterwards', () => {
    writeTodayPlaceCache(TODAY, USER, {
      label: 'Palma',
      source: 'live',
      freshness: 'fresh',
    })
    clearTodayEntryCache()

    expect(readTodayPlaceCache(TODAY, USER)).toBeNull()
  })
})

describe('[today entry cache] user scoping', () => {
  it('Given an entry recorded by another account, should read nothing', () => {
    signedInAs.userId = OTHER_USER
    writeTodayEntryCache(TODAY, entry)

    expect(readTodayEntryCache(TODAY, USER)).toBeNull()
  })

  it('Given no signed-in user at write time, should not be readable by any account later', () => {
    signedInAs.userId = null
    writeTodayEntryCache(TODAY, entry)

    signedInAs.userId = USER
    expect(readTodayEntryCache(TODAY, USER)).toBeNull()
  })

  it('Given no signed-in user at read time, should read nothing', () => {
    signedInAs.userId = USER
    writeTodayEntryCache(TODAY, entry)

    expect(readTodayEntryCache(TODAY, null)).toBeNull()
  })

  it('Given a place written after the entry for a different account, should not erase the entry owner tag', () => {
    signedInAs.userId = USER
    writeTodayEntryCache(TODAY, entry)
    writeTodayPlaceCache(TODAY, USER, { label: 'Palma', source: 'live', freshness: 'fresh' })

    expect(readTodayEntryCache(TODAY, USER)?.id).toBe('entry-1')
  })
})

describe('[today entry cache] a write for an older day', () => {
  const yesterdaysEntry: Models.MoodEntry = {
    ...entry,
    id: 'entry-yesterday',
    capturedAt: YESTERDAY,
    createdAt: YESTERDAY,
    updatedAt: YESTERDAY,
  }

  it("Given today cached with a place, should keep today's entry and place when a create for yesterday settles", async () => {
    writeTodayEntryCache(TODAY, entry)
    writeTodayPlaceCache(TODAY, USER, { label: 'Palma', source: 'live', freshness: 'fresh' })

    writeTodayEntryCache(YESTERDAY, yesterdaysEntry)

    expect(readTodayEntryCache(TODAY, USER)?.id).toBe('entry-1')
    expect(readTodayPlaceCache(TODAY, USER)).toEqual({ label: 'Palma', source: 'live', freshness: 'fresh' })

    await flushWrites()
    vi.resetModules()
    const reopened = await import('./use-today-entry-cache')
    await reopened.hydrateTodayEntryCache()

    expect(reopened.readTodayEntryCache(TODAY, USER)?.id).toBe('entry-1')
    expect(reopened.readTodayPlaceCache(TODAY, USER)).toEqual({ label: 'Palma', source: 'live', freshness: 'fresh' })
  })

  it("Given today cached, should keep it when yesterday's empty answer arrives late", () => {
    writeTodayEntryCache(TODAY, entry)

    writeTodayEntryCache(YESTERDAY, null)

    expect(readTodayEntryCache(TODAY, USER)?.id).toBe('entry-1')
  })

  it("Given today cached, should keep today's entry when yesterday's place resolves late", () => {
    writeTodayEntryCache(TODAY, entry)

    writeTodayPlaceCache(YESTERDAY, USER, { label: 'Palma', source: 'live', freshness: 'fresh' })

    expect(readTodayEntryCache(TODAY, USER)?.id).toBe('entry-1')
    expect(readTodayPlaceCache(TODAY, USER)).toBeNull()
  })

  it('Given yesterday cached, should take the write for today as before', () => {
    writeTodayEntryCache(YESTERDAY, yesterdaysEntry)

    writeTodayEntryCache(TODAY, entry)

    expect(readTodayEntryCache(TODAY, USER)?.id).toBe('entry-1')
    expect(readTodayEntryCache(YESTERDAY, USER)).toBeNull()
  })
})
