import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.stubGlobal('__DEV__', false)

const LOCAL_ONBOARDED_AT = '2026-10-25T18:00:00.000Z'

const mocks = vi.hoisted(() => {
  const store = new Map<string, string>()
  const secureStore = new Map<string, string>()
  return {
    getItem: vi.fn(async (key: string) => store.get(key) ?? null),
    setItem: vi.fn(async (key: string, value: string) => {
      store.set(key, value)
    }),
    removeItem: vi.fn(async (key: string) => {
      store.delete(key)
    }),
    isAvailableAsync: vi.fn(async () => true),
    getItemAsync: vi.fn(async (key: string) => secureStore.get(key) ?? null),
    setItemAsync: vi.fn(async (key: string, value: string) => {
      secureStore.set(key, value)
    }),
    deleteItemAsync: vi.fn(async (key: string) => {
      secureStore.delete(key)
    }),
    getRandomBytesAsync: vi.fn(async (byteCount: number) => new Uint8Array(byteCount)),
    post: vi.fn(),
    patch: vi.fn(),
    del: vi.fn(),
    invalidateQueries: vi.fn(),
    setQueryData: vi.fn(),
    getQueryData: vi.fn(),
    setAuthed: vi.fn(),
    getAuthState: vi.fn(() => ({
      user: { id: 'u1', name: null, onboardedAt: LOCAL_ONBOARDED_AT },
    })),
    writeUserCache: vi.fn(),
  }
})

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: mocks.getItem,
    setItem: mocks.setItem,
    removeItem: mocks.removeItem,
  },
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

vi.mock('@tides/react-kit', () => ({
  invalidateQueries: mocks.invalidateQueries,
  setQueryData: mocks.setQueryData,
  getQueryData: (...args: unknown[]) => mocks.getQueryData(...args),
}))

vi.mock('@sentry/react-native', () => ({ captureException: vi.fn() }))

vi.mock('../auth', () => ({
  apiClient: {
    post: (...args: unknown[]) => mocks.post(...args),
    patch: (...args: unknown[]) => mocks.patch(...args),
    delete: (...args: unknown[]) => mocks.del(...args),
  },
  authStore: {
    setAuthed: mocks.setAuthed,
    getState: () => mocks.getAuthState(),
  },
  writeUserCache: mocks.writeUserCache,
}))

vi.mock('../cache', () => ({
  journeyCache: { read: vi.fn(), write: vi.fn() },
  getPersistedCacheUserId: () => null,
}))

vi.mock('../../../modules/tides/hooks/use-today-entry-cache', () => ({
  writeTodayEntryCache: vi.fn(),
}))

vi.mock('../../../modules/tides/hooks/dream-list-cache', () => ({
  keepDream: vi.fn(),
  forgetPendingDream: vi.fn(),
}))

vi.mock('../../../modules/tides/hooks/insight-reconcile-signal', () => ({
  signalInsightReconcile: vi.fn(),
}))

vi.mock('../../../modules/health', () => ({
  recordMomentToHealth: vi.fn(),
}))

vi.mock('../../../modules/tides/hooks/weekly-reflection-signal', () => ({
  signalWeeklyReflectionMayBeDue: vi.fn(),
}))

const load = async () => {
  vi.resetModules()
  const store = await import('./outbox-store')
  const sync = await import('./sync-manager')
  return { store, sync }
}

const queuedNamePatch = () => ({
  id: 'outbox:name',
  userId: 'u1',
  kind: 'profile-patch' as const,
  payload: { name: 'Mara' },
  createdAt: '2026-10-25T17:55:00.000Z',
})

describe('[sync-manager] onboarded latch on profile-patch replies', () => {
  beforeEach(() => {
    mocks.patch.mockReset()
    mocks.setAuthed.mockClear()
    mocks.writeUserCache.mockClear()
  })

  it('BH-1: Given the local user is onboarded and a queued name patch replies with onboardedAt null, should keep the local onboardedAt in the store and the cache', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(queuedNamePatch())
    mocks.patch.mockResolvedValue({ id: 'u1', name: 'Mara', onboardedAt: null })

    await sync.syncOutbox()

    expect(mocks.patch).toHaveBeenCalledOnce()
    expect(mocks.setAuthed).toHaveBeenCalledOnce()
    expect(mocks.setAuthed).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Mara', onboardedAt: LOCAL_ONBOARDED_AT }),
    )
    expect(mocks.writeUserCache).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Mara', onboardedAt: LOCAL_ONBOARDED_AT }),
    )
  })
})
