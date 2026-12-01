import { beforeEach, describe, expect, it, vi } from 'vitest'


vi.stubGlobal('__DEV__', false)

const mocks = vi.hoisted(() => {
  const store = new Map<string, string>()
  const secureStore = new Map<string, string>()
  return {
    store,
    secureStore,
    getItem: vi.fn(async (key: string) => store.get(key) ?? null),
    setItem: vi.fn(async (key: string, value: string) => {
      store.set(key, value)
    }),
    removeItem: vi.fn(async (key: string) => {
      store.delete(key)
    }),
    getAllKeys: vi.fn(async () => [...store.keys()]),
    multiRemove: vi.fn(async (keys: string[]) => {
      for (const key of keys) store.delete(key)
    }),
    setQueryData: vi.fn(),
    seedQueryData: vi.fn(),
    getQueryData: vi.fn((..._args: unknown[]) => undefined),
    isAvailableAsync: vi.fn(async () => true),
    getItemAsync: vi.fn(async (key: string) => secureStore.get(key) ?? null),
    setItemAsync: vi.fn(async (key: string, value: string) => {
      secureStore.set(key, value)
    }),
    deleteItemAsync: vi.fn(async (key: string) => {
      secureStore.delete(key)
    }),
    getRandomBytesAsync: vi.fn(async (byteCount: number) => {
      const bytes = new Uint8Array(byteCount)
      for (let index = 0; index < byteCount; index += 1) {
        bytes[index] = (index + 1) % 256
      }
      return bytes
    }),
  }
})

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: mocks.getItem,
    setItem: mocks.setItem,
    removeItem: mocks.removeItem,
    getAllKeys: mocks.getAllKeys,
    multiRemove: mocks.multiRemove,
  },
}))

vi.mock('@tides/react-kit', () => ({
  setQueryData: mocks.setQueryData,
  seedQueryData: mocks.seedQueryData,
  getQueryData: (...args: unknown[]) => mocks.getQueryData(...args),
}))

vi.mock('expo-secure-store', () => ({
  isAvailableAsync: mocks.isAvailableAsync,
  getItemAsync: mocks.getItemAsync,
  setItemAsync: mocks.setItemAsync,
  deleteItemAsync: mocks.deleteItemAsync,
}))

vi.mock('expo-crypto', () => ({
  getRandomBytesAsync: mocks.getRandomBytesAsync,
}))

import {
  createPersistedCache,
  clearAllPersistedCaches,
  essayCatalogCache,
  essayStatesCache,
  hydrateAllPersistedCaches,
  journeyCache,
  keptWordsCache,
  dreamWordsCache,
  activeInsightsCache,
  placeLabelCache,
  skyEchoCache,
  memoryThreadCache,
  droppedThreadLabelsCache,
  purgeLegacyPersistedCaches,
  setPersistedCacheLocale,
  setPersistedCacheUserId,
} from './persisted-query-cache'

type Item = { id: string; value: number }

const STORAGE_KEY = 'tides.test.persisted.v1'

const flushEncryptedWrite = async (): Promise<void> => {
  for (let index = 0; index < 20; index += 1) {
    await Promise.resolve()
  }
}

const makeCache = (version = 1, validate?: (d: unknown) => d is Item[]) =>
  createPersistedCache<Item[]>({ storageKey: STORAGE_KEY, version, ...(validate ? { validate } : {}) })

describe('[createPersistedCache]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
  })

  it('Given a written value, when hydrated and read, should return the same value', async () => {
    const writer = makeCache()
    const payload: Item[] = [{ id: 'a', value: 1 }]
    writer.write(payload)
    await flushEncryptedWrite()

    const reader = makeCache()
    expect(reader.read()).toBeNull()
    await reader.hydrate()

    expect(reader.read()).toEqual(payload)
  })

  it('Given a blob with a mismatched version, when hydrated, should read null', async () => {
    makeCache(1).write([{ id: 'a', value: 1 }])

    const reader = makeCache(2)
    await reader.hydrate()

    expect(reader.read()).toBeNull()
  })

  it('Given a corrupt blob, when hydrated, should read null', async () => {
    mocks.store.set(STORAGE_KEY, '{not valid json')

    const reader = makeCache()
    await reader.hydrate()

    expect(reader.read()).toBeNull()
  })

  it('Given a validate guard that rejects, when hydrated, should read null', async () => {
    makeCache().write([{ id: 'a', value: 1 }])

    const isNever = (_d: unknown): _d is Item[] => false
    const reader = makeCache(1, isNever)
    await reader.hydrate()

    expect(reader.read()).toBeNull()
  })

  it('Given a written value, when cleared, should wipe the mirror and storage key', async () => {
    const cache = makeCache()
    cache.write([{ id: 'a', value: 1 }])
    expect(cache.read()).not.toBeNull()

    cache.clear()

    expect(cache.read()).toBeNull()
    expect(mocks.removeItem).toHaveBeenCalledWith(STORAGE_KEY)
  })

  it('Given a hydrated mirror, when seedQuery is called, should call seedQueryData with the value', async () => {
    makeCache().write([{ id: 'a', value: 1 }])
    await flushEncryptedWrite()
    const reader = makeCache()
    await reader.hydrate()

    reader.seedQuery(['mood-entries'])

    expect(mocks.seedQueryData).toHaveBeenCalledTimes(1)
    expect(mocks.seedQueryData).toHaveBeenCalledWith(['mood-entries'], [{ id: 'a', value: 1 }])
  })

  it('Given an empty mirror, when seedQuery is called, should not call seedQueryData', async () => {
    const reader = makeCache()
    await reader.hydrate()

    reader.seedQuery(['mood-entries'])

    expect(mocks.seedQueryData).not.toHaveBeenCalled()
  })

  it('Given a write, when read synchronously without hydrating, should reflect the value immediately', () => {
    const cache = makeCache()
    cache.write([{ id: 'sync', value: 9 }])
    expect(cache.read()).toEqual([{ id: 'sync', value: 9 }])
  })

  it('Given a fresh cache, should report unhydrated until hydrate resolves', async () => {
    const cache = makeCache()
    expect(cache.isHydrated()).toBe(false)
    await cache.hydrate()
    expect(cache.isHydrated()).toBe(true)
    await expect(cache.whenHydrated()).resolves.toBeUndefined()
  })

  it('Given a write during an in-flight hydrate, should not clobber the newer write', async () => {
    const legacy = JSON.stringify({ version: 1, data: [{ id: 'old', value: 1 }] })
    mocks.store.set(STORAGE_KEY, legacy)

    const cache = makeCache()
    const hydration = cache.hydrate()
    cache.write([{ id: 'new', value: 2 }])
    await hydration

    expect(cache.read()).toEqual([{ id: 'new', value: 2 }])
  })

  it('Given a hydrate for user A resolved, when a hydrate for user B begins, should report unhydrated until B lands', async () => {
    let active = 'user-a'
    const cache = createPersistedCache<Item[]>({
      storageKey: () => STORAGE_KEY + active,
      version: 1,
    })

    mocks.store.set(STORAGE_KEY + 'user-a', JSON.stringify({ version: 1, data: [{ id: 'a', value: 1 }] }))
    await cache.hydrate()
    expect(cache.isHydrated()).toBe(true)
    expect(cache.read()).toEqual([{ id: 'a', value: 1 }])

    active = 'user-b'
    const pendingRead: { release: (() => void) | null } = { release: null }
    mocks.getItem.mockImplementationOnce(
      () =>
        new Promise<string | null>((resolve) => {
          pendingRead.release = () =>
            resolve(JSON.stringify({ version: 1, data: [{ id: 'b', value: 2 }] }))
        }),
    )

    let resolvedForB = false
    const hydrationB = cache.hydrate()
    void cache.whenHydrated().then(() => {
      resolvedForB = true
    })

    expect(cache.isHydrated()).toBe(false)

    await Promise.resolve()
    await Promise.resolve()
    expect(resolvedForB).toBe(false)

    pendingRead.release?.()
    await hydrationB

    expect(cache.isHydrated()).toBe(true)
    expect(resolvedForB).toBe(true)
    expect(cache.read()).toEqual([{ id: 'b', value: 2 }])
  })

  it('Given whenHydrated captured before the first-ever hydrate, should resolve once that hydrate completes', async () => {
    const cache = makeCache()
    let resolved = false
    const captured = cache.whenHydrated()
    void captured.then(() => {
      resolved = true
    })

    expect(cache.isHydrated()).toBe(false)
    expect(resolved).toBe(false)

    await cache.hydrate()

    expect(cache.isHydrated()).toBe(true)
    expect(resolved).toBe(true)
    await expect(captured).resolves.toBeUndefined()
  })

  it('Given a hydrate in flight, when a second hydrate begins before the first lands, should resolve whenHydrated only when the second lands', async () => {
    const cache = makeCache()
    const pendingFirst: { release: (() => void) | null } = { release: null }
    const pendingSecond: { release: (() => void) | null } = { release: null }

    mocks.getItem.mockImplementationOnce(
      () =>
        new Promise<string | null>((resolve) => {
          pendingFirst.release = () =>
            resolve(JSON.stringify({ version: 1, data: [{ id: 'first', value: 1 }] }))
        }),
    )
    mocks.getItem.mockImplementationOnce(
      () =>
        new Promise<string | null>((resolve) => {
          pendingSecond.release = () =>
            resolve(JSON.stringify({ version: 1, data: [{ id: 'second', value: 2 }] }))
        }),
    )

    let resolved = false
    const captured = cache.whenHydrated()
    void captured.then(() => {
      resolved = true
    })

    const hydration1 = cache.hydrate()
    const hydration2 = cache.hydrate()

    expect(cache.isHydrated()).toBe(false)

    pendingFirst.release?.()
    await hydration1
    await Promise.resolve()
    await Promise.resolve()

    expect(cache.isHydrated()).toBe(false)
    expect(resolved).toBe(false)

    pendingSecond.release?.()
    await hydration2
    await captured

    expect(cache.isHydrated()).toBe(true)
    expect(resolved).toBe(true)
    expect(cache.read()).toEqual([{ id: 'second', value: 2 }])
  })
})

describe('[droppedThreadLabelsCache]', () => {
  const key = 'tides.cache.droppedThreadLabels.v1.user-a'
  const labels = Array.from({ length: 25 }, (_, index) => `label-${index}`)

  beforeEach(() => {
    mocks.store.clear()
    setPersistedCacheUserId('user-a')
    droppedThreadLabelsCache.clear()
  })

  it('keeps only the 20 most recent unique labels, moving a repeated drop to the end', async () => {
    await droppedThreadLabelsCache.writeSettled([...labels, 'label-10', 'label-24'])
    const expected = [...labels.slice(5).filter((label) => label !== 'label-10'), 'label-10']
    expected.splice(expected.indexOf('label-24'), 1)
    expected.push('label-24')
    expect(droppedThreadLabelsCache.read()).toEqual(expected)
    await droppedThreadLabelsCache.hydrate()
    expect(droppedThreadLabelsCache.read()).toEqual(expected)
  })

  it('bounds and de-duplicates older persisted lists on hydration', async () => {
    mocks.store.set(key, JSON.stringify({ version: 1, data: [...labels, 'label-0', 'label-24'] }))
    await droppedThreadLabelsCache.hydrate()
    expect(droppedThreadLabelsCache.read()).toEqual([...labels.slice(6, 24), 'label-0', 'label-24'])
    await flushEncryptedWrite()
    await droppedThreadLabelsCache.hydrate()
    expect(droppedThreadLabelsCache.read()).toHaveLength(20)
  })

  it('notifies reactive readers on writes, hydration and clearing', async () => {
    const changed = vi.fn()
    const unsubscribe = droppedThreadLabelsCache.subscribe(changed)
    try {
      droppedThreadLabelsCache.write(['one'])
      expect(changed).toHaveBeenCalledTimes(1)
      await flushEncryptedWrite()
      await droppedThreadLabelsCache.hydrate()
      expect(changed).toHaveBeenCalledTimes(2)
      droppedThreadLabelsCache.clear()
      expect(droppedThreadLabelsCache.read()).toBeNull()
      expect(changed).toHaveBeenCalledTimes(3)
    } finally {
      unsubscribe()
    }
  })
})

describe('[skyEchoCache] validate guard', () => {
  const KEY = 'tides.cache.skyEcho.v1.user-a'

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
    setPersistedCacheUserId('user-a')
  })

  const blobOf = (data: unknown): string => JSON.stringify({ version: 1, data })

  it('Given a well-shaped blob, when hydrated, should read it', async () => {
    mocks.store.set(
      KEY,
      blobOf({
        pinnedLocalDate: '2026-06-15',
        selection: { entryId: 'a', tier: 'B', matchKind: 'moon' },
        cooldown: { a: 5 },
        lastEchoEpochDay: 5,
      }),
    )
    await skyEchoCache.hydrate()
    expect(skyEchoCache.read()?.pinnedLocalDate).toBe('2026-06-15')
    setPersistedCacheUserId(null)
  })

  it('Given a blob with non-numeric cooldown values, when hydrated, should read null', async () => {
    mocks.store.set(
      KEY,
      blobOf({
        pinnedLocalDate: '2026-06-15',
        selection: null,
        cooldown: { a: 'nope' },
        lastEchoEpochDay: null,
      }),
    )
    await skyEchoCache.hydrate()
    expect(skyEchoCache.read()).toBeNull()
    setPersistedCacheUserId(null)
  })

  it('Given a blob with a malformed selection, when hydrated, should read null', async () => {
    mocks.store.set(
      KEY,
      blobOf({
        pinnedLocalDate: '2026-06-15',
        selection: { entryId: 'a', tier: 5, matchKind: 'moon' },
        cooldown: {},
        lastEchoEpochDay: null,
      }),
    )
    await skyEchoCache.hydrate()
    expect(skyEchoCache.read()).toBeNull()
    setPersistedCacheUserId(null)
  })
})

describe('[createPersistedCache] encryption', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
  })

  it('Given a legacy plaintext blob in storage, when hydrated, should parse it immediately and migrate it to an encrypted blob', async () => {
    const legacyBlob = JSON.stringify({ version: 1, data: [{ id: 'legacy', value: 7 }] })
    mocks.store.set(STORAGE_KEY, legacyBlob)

    const reader = makeCache(1)
    await reader.hydrate()

    expect(reader.read()).toEqual([{ id: 'legacy', value: 7 }])

    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()

    const migrated = mocks.store.get(STORAGE_KEY)
    expect(migrated).not.toBe(legacyBlob)
    expect(migrated?.startsWith('tides.enc.v1:')).toBe(true)
  })

  it('Given a value written, when persisted, should store an encrypted blob rather than plaintext JSON', async () => {
    const writer = makeCache(1)
    writer.write([{ id: 'fresh', value: 3 }])

    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()

    const stored = mocks.store.get(STORAGE_KEY)
    expect(stored?.startsWith('tides.enc.v1:')).toBe(true)
  })

  it('Given a value written and encrypted, when a fresh cache instance hydrates, should decrypt and return the same value', async () => {
    const writer = makeCache(1)
    const payload: Item[] = [{ id: 'fresh', value: 3 }]
    writer.write(payload)

    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()

    const reader = makeCache(1)
    await reader.hydrate()

    expect(reader.read()).toEqual(payload)
  })
})

describe('[createPersistedCache] locale-keyed', () => {
  const BASE = 'tides.test.keyed.v2'
  let active = 'en'

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
    active = 'en'
  })

  const makeKeyed = () =>
    createPersistedCache<Item[]>({
      storageKey: () => `${BASE}.${active}`,
      clearKeys: () => ['en', 'es',  'pt-br'].map((l) => `${BASE}.${l}`),
      version: 2,
    })

  it('Given a write under one locale, when the locale changes, should not seed the new locale from the old blob', async () => {
    const en = makeKeyed()
    en.write([{ id: 'en', value: 1 }])
    await flushEncryptedWrite()
    expect(mocks.store.has(`${BASE}.en`)).toBe(true)

    active = 'es'
    const es = makeKeyed()
    await es.hydrate()

    expect(es.read()).toBeNull()
    expect(mocks.store.has(`${BASE}.es`)).toBe(false)
  })

  it('Given blobs persisted under multiple locales, when cleared, should remove every locale variant', async () => {
    active = 'en'
    makeKeyed().write([{ id: 'en', value: 1 }])
    active = 'es'
    const cache = makeKeyed()
    cache.write([{ id: 'es', value: 2 }])

    cache.clear()

    expect(mocks.store.has(`${BASE}.en`)).toBe(false)
    expect(mocks.store.has(`${BASE}.es`)).toBe(false)
  })

  it('Given setPersistedCacheLocale, when the shared insight cache writes, should key by the active user and locale', async () => {
    setPersistedCacheUserId('user-a')
    setPersistedCacheLocale('pt-br')
    activeInsightsCache.write({ items: [], roomSky: null, moonRecurrence: null, leaning: null })
    await flushEncryptedWrite()
    expect(mocks.store.has('tides.cache.insightsActive.v2.user-a.pt-br')).toBe(true)
    setPersistedCacheLocale('en')
    setPersistedCacheUserId(null)
  })

  it('Given a place label cached under one locale, when the app language changes, should not read it under the new locale', async () => {
    setPersistedCacheUserId('user-a')
    setPersistedCacheLocale('en')
    placeLabelCache.write({ entries: [{ latitude: 41.38, longitude: 2.16, label: 'Barcelona' }] })
    await flushEncryptedWrite()
    expect(mocks.store.has('tides.cache.placeLabels.v2.user-a.en')).toBe(true)

    setPersistedCacheLocale('es')
    await placeLabelCache.hydrate()

    expect(placeLabelCache.read()).toBeNull()
    setPersistedCacheLocale('en')
    setPersistedCacheUserId(null)
  })

  it('Given a label cached under the retired v1 key, when the cache hydrates, should not read it', async () => {
    setPersistedCacheUserId('user-a')
    setPersistedCacheLocale('en')
    mocks.store.set(
      'tides.cache.placeLabels.v1.user-a.en',
      JSON.stringify({ version: 1, value: { entries: [{ latitude: 41.35, longitude: 2.09, label: 'Cornellà' }] } }),
    )

    await placeLabelCache.hydrate()

    expect(placeLabelCache.read()).toBeNull()
    setPersistedCacheUserId(null)
  })
})

describe('[createPersistedCache] user-scoped isolation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
    setPersistedCacheLocale('en')
    setPersistedCacheUserId(null)
  })

  it('Given no active user, when written, should be inert (no storage, no mirror)', () => {
    journeyCache.write([{ id: 'ghost' } as never])
    expect(journeyCache.read()).toBeNull()
    expect(mocks.setItem).not.toHaveBeenCalled()
  })

  it('Given a write under user A, when user B hydrates, should not read user A blob', async () => {
    setPersistedCacheUserId('user-a')
    journeyCache.write([{ id: 'a-entry' } as never])
    await flushEncryptedWrite()
    expect(mocks.store.has('tides.cache.moodEntries.v2.user-a')).toBe(true)

    setPersistedCacheUserId('user-b')
    await journeyCache.hydrate()

    expect(journeyCache.read()).toBeNull()
    expect(mocks.store.has('tides.cache.moodEntries.v2.user-b')).toBe(false)
    setPersistedCacheUserId(null)
  })
})

const MEMORY_THREAD_V1_KEY = 'tides.cache.memoryThread.v1.user-a'
const MEMORY_THREAD_V2_KEY = 'tides.cache.memoryThread.v2.user-a'

const threadSourceEntry = {
  id: 'e-new',
  userId: 'user-a',
  intensity: 3,
  moodSlot: 2,
  descriptor: 'calm',
  reflection: 'the entry wrote this, not a template',
  capturedAt: '2026-08-10T12:00:00.000Z',
  createdAt: '2026-08-10T12:00:00.000Z',
  updatedAt: '2026-08-10T12:00:00.000Z',
}

const threadSelection = () => ({
  threadKey: 'e-old',
  label: 'the job',
  ageInDays: 9,
  ageBucket: 'week',
  sourceEntryId: 'e-new',
  sourceEntry: threadSourceEntry,
  occurrenceEntryIds: ['e-new', 'e-old'],
})

describe('[clearAllPersistedCaches]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
    setPersistedCacheUserId('user-a')
  })

  it('Given the shared instances, when called, should clear each instance mirror', () => {
    journeyCache.write([])
    expect(journeyCache.read()).not.toBeNull()

    clearAllPersistedCaches()

    expect(journeyCache.read()).toBeNull()
    setPersistedCacheUserId(null)
  })

  it('Given words set aside on a day that already had a page, when signing out, should clear them with the rest', () => {
    keptWordsCache.write({
      'outbox:1': { from: '2026-10-24T22:00:00.000Z', to: '2026-10-25T22:00:00.000Z', note: 'lo que quedó', keptAt: '2026-10-25T09:00:00.000Z' },
    })

    clearAllPersistedCaches()

    expect(keptWordsCache.read()).toBeNull()
    setPersistedCacheUserId(null)
  })

  it('Given dream words set aside from an offline conflict, when signing out, should clear them with the rest', () => {
    dreamWordsCache.write({
      'outbox:1': { dayKey: '2026-10-25', note: 'el mar', keptAt: '2026-10-25T09:00:00.000Z' },
    })

    clearAllPersistedCaches()

    expect(dreamWordsCache.read()).toBeNull()
    setPersistedCacheUserId(null)
  })

  it('Given memoryThreadCache holds a pinned selection, when called, should clear it too (leak guard)', () => {
    memoryThreadCache.write({
      pinnedLocalDate: '2026-08-19',
      selection: threadSelection(),
      cooldown: { 'e-new': 20684, 'e-old': 20684 },
    })
    expect(memoryThreadCache.read()).not.toBeNull()

    clearAllPersistedCaches()

    expect(memoryThreadCache.read()).toBeNull()
    setPersistedCacheUserId(null)
  })

  it('clears dropped-thread labels on sign-out and hydrates them with the account caches', async () => {
    setPersistedCacheUserId('u1')
    await droppedThreadLabelsCache.writeSettled(['las actas'])
    await hydrateAllPersistedCaches()
    expect(droppedThreadLabelsCache.isHydrated()).toBe(true)
    expect(droppedThreadLabelsCache.read()).toEqual(['las actas'])
    expect(mocks.store.get('tides.cache.droppedThreadLabels.v1.u1')).not.toContain('las actas')
    clearAllPersistedCaches()
    expect(droppedThreadLabelsCache.read()).toBeNull()
    setPersistedCacheUserId(null)
  })

  it('Given a v1 thread key left behind by an older build, when called, should remove its bytes rather than leave the label behind', () => {
    mocks.store.set(
      MEMORY_THREAD_V1_KEY,
      JSON.stringify({ version: 1, data: { pinnedLocalDate: '2026-08-19', selection: null, cooldown: {} } }),
    )

    clearAllPersistedCaches()

    expect(mocks.store.has(MEMORY_THREAD_V1_KEY)).toBe(false)
    setPersistedCacheUserId(null)
  })
})

describe('[clearAllPersistedCaches] essays', () => {
  const EXPECTED_KEYS = [
    'tides.cache.essayCatalog.v1.user-a',
    'tides.cache.essayStates.v2.user-a',
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
    setPersistedCacheUserId('user-a')
  })

  it('Given every essay cache holds this reader’s data, when called, should clear each mirror and remove its bytes', async () => {
    essayCatalogCache.write({ userId: 'user-a', locale: 'en', essays: [] })
    essayStatesCache.write({
      userId: 'user-a',
      states: [{ essayId: 'a', pinnedAt: '2026-10-01T10:00:00.000Z', dismissedAt: null, releasedAt: null }],
    })
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()
    expect(EXPECTED_KEYS.every((key) => mocks.store.has(key))).toBe(true)

    clearAllPersistedCaches()

    expect(essayCatalogCache.read()).toBeNull()
    expect(essayStatesCache.read()).toBeNull()
    expect(EXPECTED_KEYS.some((key) => mocks.store.has(key))).toBe(false)
    setPersistedCacheUserId(null)
  })

  it('Given every cache the essays module exports, should be on the list that sign-out clears', async () => {
    const exported = Object.values(await import('./persisted-essay-caches')).filter(
      (value): value is typeof essayCatalogCache =>
        typeof value === 'object' && value !== null && 'clear' in value,
    )
    const cleared = new Set<unknown>()
    for (const cache of exported) {
      const original = cache.clear
      cache.clear = () => {
        cleared.add(cache)
        original()
      }
    }

    clearAllPersistedCaches()

    expect(exported.length).toBeGreaterThan(0)
    expect(cleared.size).toBe(exported.length)
    setPersistedCacheUserId(null)
  })
})

describe('[memoryThreadCache] v2 drop', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
    mocks.secureStore.clear()
    setPersistedCacheUserId('user-a')
  })

  it('Given a persisted v1 thread state, should discard it rather than render a card whose press cannot open', async () => {
    mocks.store.set(
      MEMORY_THREAD_V1_KEY,
      JSON.stringify({
        version: 1,
        data: {
          pinnedLocalDate: '2026-08-19',
          selection: {
            threadKey: 'e-old',
            label: 'the job',
            ageInDays: 9,
            ageBucket: 'week',
            sourceEntryId: 'e-new',
            occurrenceEntryIds: ['e-new', 'e-old'],
          },
          cooldown: { 'e-new': 20684, 'e-old': 20684 },
        },
      }),
    )

    await memoryThreadCache.hydrate()

    expect(memoryThreadCache.read()).toBeNull()
    setPersistedCacheUserId(null)
  })

  it('Given a v2 blob whose selection carries no sourceEntry, should reject it at read time', async () => {
    const { sourceEntry: _dropped, ...withoutEntry } = threadSelection()
    mocks.store.set(
      MEMORY_THREAD_V2_KEY,
      JSON.stringify({
        version: 2,
        data: { pinnedLocalDate: '2026-08-19', selection: withoutEntry, cooldown: {} },
      }),
    )

    await memoryThreadCache.hydrate()

    expect(memoryThreadCache.read()).toBeNull()
    setPersistedCacheUserId(null)
  })

  it('Given a v2 blob whose sourceEntry has an empty reflection, should reject it at read time', async () => {
    mocks.store.set(
      MEMORY_THREAD_V2_KEY,
      JSON.stringify({
        version: 2,
        data: {
          pinnedLocalDate: '2026-08-19',
          selection: {
            ...threadSelection(),
            sourceEntry: { ...threadSourceEntry, reflection: '   ' },
          },
          cooldown: {},
        },
      }),
    )

    await memoryThreadCache.hydrate()

    expect(memoryThreadCache.read()).toBeNull()
    setPersistedCacheUserId(null)
  })

  it('Given a v2 blob whose selection carries a readable entry, should restore it', async () => {
    mocks.store.set(
      MEMORY_THREAD_V2_KEY,
      JSON.stringify({
        version: 2,
        data: { pinnedLocalDate: '2026-08-19', selection: threadSelection(), cooldown: {} },
      }),
    )

    await memoryThreadCache.hydrate()

    expect(memoryThreadCache.read()?.selection?.sourceEntry.reflection).toBe(
      'the entry wrote this, not a template',
    )
    setPersistedCacheUserId(null)
  })
})

describe('[hydrateAllPersistedCaches]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
    mocks.secureStore.clear()
    setPersistedCacheUserId('user-a')
    setPersistedCacheLocale('en')
  })

  it('Given the app boots, when it hydrates, should read the memory-thread key so the thread card reader is never left waiting', async () => {
    await hydrateAllPersistedCaches()

    expect(mocks.getItem).toHaveBeenCalledWith(MEMORY_THREAD_V2_KEY)
    setPersistedCacheUserId(null)
  })

  it('Given every cache the app clears on sign-out, when it boots, should read each of their keys', async () => {
    await hydrateAllPersistedCaches()

    expect(new Set(mocks.getItem.mock.calls.map(([key]) => key))).toEqual(
      new Set([
        'tides.cache.moodEntries.v2.user-a',
        'tides.cache.droppedThreadLabels.v1.user-a',
        'tides.cache.dreams.v1.user-a',
        'tides.cache.echoesOverview.v1.user-a',
        'tides.cache.openThreads.v1.user-a',
        'tides.cache.lightReflection.v2.user-a',
        'tides.cache.skyEcho.v1.user-a',
        MEMORY_THREAD_V2_KEY,
        'tides.cache.dailyBeats.v1.user-a',
        'tides.cache.entryEditDrafts.v1.user-a',
        'tides.cache.keptWords.v1.user-a',
        'tides.cache.dreamWords.v1.user-a',
        'tides.cache.placeLabels.v2.user-a.en',
        'tides.cache.promptHistory.v1.user-a',
        'tides.cache.insightsActive.v2.user-a.en',
        'tides.cache.insightCurrent.v2.user-a.en',
        'tides.cache.weeklyReflection.v2.user-a.en',
        'tides.cache.weeklyHoroscope.v1.user-a.en',
        'tides.cache.affectField.v1.user-a',
        'tides.cache.questionsOffer.v3.user-a',
        'tides.cache.essayCatalog.v1.user-a',
        'tides.cache.essayStates.v2.user-a',
      ]),
    )
    setPersistedCacheUserId(null)
  })
})

describe('[purgeLegacyPersistedCaches]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
  })

  it('Given retired user-scoped natal-story blobs, should remove every locale and leave active cache keys intact', async () => {
    mocks.store.set('tides.cache.natalStory.v1.user-a.en', 'encrypted-a')
    mocks.store.set('tides.cache.natalStory.v1.user-b.pt-br', 'encrypted-b')
    mocks.store.set('tides.cache.weeklyHoroscope.v1.user-a.en', 'keep')

    await purgeLegacyPersistedCaches()

    expect(mocks.store.has('tides.cache.natalStory.v1.user-a.en')).toBe(false)
    expect(mocks.store.has('tides.cache.natalStory.v1.user-b.pt-br')).toBe(false)
    expect(mocks.store.get('tides.cache.weeklyHoroscope.v1.user-a.en')).toBe('keep')
    expect(mocks.store.get('tides.cache.legacyPurged.v2')).toBe('1')
  })
})
