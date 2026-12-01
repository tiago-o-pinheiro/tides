import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.stubGlobal('__DEV__', false)

const mocks = vi.hoisted(() => {
  const store = new Map<string, string>()
  return {
    store,
    getItem: vi.fn(async (key: string) => store.get(key) ?? null),
    setItem: vi.fn(async (key: string, value: string) => {
      store.set(key, value)
    }),
    removeItem: vi.fn(async (key: string) => {
      store.delete(key)
    }),
    multiRemove: vi.fn(async (keys: string[]) => {
      for (const key of keys) store.delete(key)
    }),
  }
})

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: mocks.getItem,
    setItem: mocks.setItem,
    removeItem: mocks.removeItem,
    multiRemove: mocks.multiRemove,
  },
}))

vi.mock('@tides/react-kit', () => ({
  setQueryData: vi.fn(),
  getQueryData: vi.fn(() => undefined),
}))

vi.mock('./encrypted-storage', () => ({
  isEncryptedBlob: () => false,
  readEncryptedItem: async (
    source: { getItem: (key: string) => Promise<string | null> },
    key: string,
  ) => source.getItem(key),
  writeEncryptedItem: async (
    storage: { setItem: (key: string, value: string) => Promise<void> },
    key: string,
    value: string,
  ) => storage.setItem(key, value),
}))

import { questionsOfferCache, setPersistedCacheUserId } from './persisted-query-cache'

const LEGACY_KEY = 'tides.cache.questionsOffer.v2.user-1'
const KEY = 'tides.cache.questionsOffer.v3.user-1'

describe('[questionsOfferCache]', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    mocks.store.clear()
    setPersistedCacheUserId(null)
    await questionsOfferCache.hydrate()
    setPersistedCacheUserId('user-1')
  })

  it('Given a record left by an older build, should discard it rather than let a moment spent by merely entering keep silencing the offer', async () => {
    mocks.store.set(
      LEGACY_KEY,
      JSON.stringify({
        version: 2,
        data: { userId: 'user-1', youOpenCount: 4, enteredAt: '2026-09-01T10:00:00.000Z' },
      }),
    )

    await questionsOfferCache.hydrate()

    expect(questionsOfferCache.read()).toBeNull()
  })

  it('Given the old shape stored under the current key, should refuse to read it', async () => {
    mocks.store.set(
      KEY,
      JSON.stringify({
        version: 3,
        data: { userId: 'user-1', youOpenCount: 4, enteredAt: '2026-09-01T10:00:00.000Z' },
      }),
    )

    await questionsOfferCache.hydrate()

    expect(questionsOfferCache.read()).toBeNull()
  })

  it('Given a decline and a kept set, should keep both moments apart across a restart', async () => {
    questionsOfferCache.write({
      userId: 'user-1',
      youOpenCount: 3,
      declinedAt: '2026-09-01T10:00:00.000Z',
      keptAt: '2026-09-08T10:00:00.000Z',
    })
    await Promise.resolve()

    await questionsOfferCache.hydrate()

    expect(questionsOfferCache.read()).toEqual({
      userId: 'user-1',
      youOpenCount: 3,
      declinedAt: '2026-09-01T10:00:00.000Z',
      keptAt: '2026-09-08T10:00:00.000Z',
    })
  })

  it('Given a written record, should store it under its own generation of key and version', async () => {
    questionsOfferCache.write({
      userId: 'user-1',
      youOpenCount: 1,
      declinedAt: null,
      keptAt: null,
    })
    await Promise.resolve()

    expect([...mocks.store.keys()]).toEqual([KEY])
    expect(JSON.parse(mocks.store.get(KEY) ?? '{}').version).toBe(3)
  })

  it('Given nothing declined and nothing kept, should keep the openings and no moment', async () => {
    questionsOfferCache.write({
      userId: 'user-1',
      youOpenCount: 1,
      declinedAt: null,
      keptAt: null,
    })
    await Promise.resolve()

    await questionsOfferCache.hydrate()

    expect(questionsOfferCache.read()?.declinedAt).toBeNull()
    expect(questionsOfferCache.read()?.keptAt).toBeNull()
  })
})
