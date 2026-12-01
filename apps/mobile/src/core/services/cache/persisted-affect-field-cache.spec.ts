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
    multiRemove: vi.fn(async (keys: string[]) => {
      for (const key of keys) store.delete(key)
    }),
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
    multiRemove: mocks.multiRemove,
  },
}))

vi.mock('@tides/react-kit', () => ({
  setQueryData: vi.fn(),
  getQueryData: vi.fn(() => undefined),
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
  affectFieldCache,
  hydrateAllPersistedCaches,
  setPersistedCacheUserId,
  type PersistedAffectField,
} from './persisted-query-cache'

const flushEncryptedWrite = async (): Promise<void> => {
  for (let index = 0; index < 20; index += 1) {
    await Promise.resolve()
  }
}

const blobFor = (userId: string, entryId: string): PersistedAffectField => ({
  userId,
  field: {
    entries: [
      { id: entryId, capturedAt: '2026-08-01T09:00:00.000Z', intensity: 3, moodSlot: 2 },
    ],
    truncated: false,
  },
  fetchedAt: 1_756_000_000_000,
  lastAnnouncedEntryId: null,
})

describe('[affectFieldCache]', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    mocks.store.clear()
    mocks.secureStore.clear()
    setPersistedCacheUserId(null)
    await affectFieldCache.hydrate()
  })

  it("Given two accounts on one device, should not let the second account read the first's field", async () => {
    setPersistedCacheUserId('user-1')
    affectFieldCache.write(blobFor('user-1', 'entry-1'))
    await flushEncryptedWrite()

    setPersistedCacheUserId('user-2')
    await affectFieldCache.hydrate()

    expect(affectFieldCache.read()).toBeNull()

    setPersistedCacheUserId('user-1')
    await affectFieldCache.hydrate()

    expect(affectFieldCache.read()?.field.entries[0]?.id).toBe('entry-1')
  })

  it('Given a written field, should store it under a key carrying the user id', async () => {
    setPersistedCacheUserId('user-1')
    affectFieldCache.write(blobFor('user-1', 'entry-1'))
    await flushEncryptedWrite()

    expect([...mocks.store.keys()]).toEqual(['tides.cache.affectField.v1.user-1'])
  })

  it('Given no signed-in user, should refuse to write anything', async () => {
    affectFieldCache.write(blobFor('user-1', 'entry-1'))
    await flushEncryptedWrite()

    expect(mocks.store.size).toBe(0)
    expect(affectFieldCache.read()).toBeNull()
  })

  it('Given a stored blob missing the field envelope, should read null rather than a half-drawn portrait', async () => {
    setPersistedCacheUserId('user-1')
    mocks.store.set(
      'tides.cache.affectField.v1.user-1',
      JSON.stringify({ version: 1, data: { userId: 'user-1', fetchedAt: 1, lastAnnouncedEntryId: null } }),
    )

    await affectFieldCache.hydrate()

    expect(affectFieldCache.read()).toBeNull()
  })

  it('Given boot hydration, should hydrate the affect field alongside the other caches', async () => {
    setPersistedCacheUserId('user-1')
    affectFieldCache.write(blobFor('user-1', 'entry-1'))
    await flushEncryptedWrite()
    setPersistedCacheUserId('user-2')
    await affectFieldCache.hydrate()
    setPersistedCacheUserId('user-1')

    await hydrateAllPersistedCaches()

    expect(affectFieldCache.isHydrated()).toBe(true)
    expect(affectFieldCache.read()?.field.entries[0]?.id).toBe('entry-1')
  })
})
