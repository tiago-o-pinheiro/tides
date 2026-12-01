import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HttpError } from '@tides/http-client'
import { Models } from '@tides/models'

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
    post: vi.fn(),
    get: vi.fn(),
    patch: vi.fn(),
    del: vi.fn(),
    invalidateQueries: vi.fn(),
    setQueryData: vi.fn(),
    getQueryData: vi.fn(),
    journeyRead: vi.fn(),
    journeyWrite: vi.fn(),
    setAuthed: vi.fn(),
    getAuthState: vi.fn((): { user: { id: string } | null } => ({ user: { id: 'u1' } })),
    writeUserCache: vi.fn(),
    writeTodayEntryCache: vi.fn(),
    signalInsightReconcile: vi.fn(),
    signalWeeklyReflectionMayBeDue: vi.fn(),
    recordMomentToHealth: vi.fn(),
    keepDream: vi.fn(),
    forgetPendingDream: vi.fn(),
    keepWordsAside: vi.fn(async (_words: unknown) => true),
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
    get: (...args: unknown[]) => mocks.get(...args),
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
  journeyCache: {
    read: (...args: unknown[]) => mocks.journeyRead(...args),
    write: (...args: unknown[]) => mocks.journeyWrite(...args),
  },
  getPersistedCacheUserId: () => null,
  keepWordsAside: (words: unknown) => mocks.keepWordsAside(words),
}))

vi.mock('../../../modules/tides/hooks/use-today-entry-cache', () => ({
  writeTodayEntryCache: mocks.writeTodayEntryCache,
}))

vi.mock('../../../modules/tides/hooks/dream-list-cache', () => ({
  keepDream: mocks.keepDream,
  forgetPendingDream: mocks.forgetPendingDream,
}))

vi.mock('../../../modules/tides/hooks/insight-reconcile-signal', () => ({
  signalInsightReconcile: mocks.signalInsightReconcile,
}))

vi.mock('../../../modules/health', () => ({
  recordMomentToHealth: (...args: unknown[]) => mocks.recordMomentToHealth(...args),
}))

vi.mock('../../../modules/tides/hooks/weekly-reflection-signal', () => ({
  signalWeeklyReflectionMayBeDue: mocks.signalWeeklyReflectionMayBeDue,
}))

type StoreModule = typeof import('./outbox-store')
type SyncModule = typeof import('./sync-manager')

const load = async (): Promise<{ store: StoreModule; sync: SyncModule }> => {
  vi.resetModules()
  const store = await import('./outbox-store')
  const sync = await import('./sync-manager')
  return { store, sync }
}

const moonPhase: Models.MoonPhaseSnapshot = { phase: 'full', illumination: 1 }

const DAY = { from: '2026-06-02T00:00:00.000Z', to: '2026-06-03T00:00:00.000Z' }

const moodOnlyItem = (id: string) =>
  ({
    id,
    userId: 'u1',
    kind: 'mood-create' as const,
    clientEntryId: `pending:${id}`,
    payload: {
      intensity: 4,
      moodSlot: 3,
      descriptor: 'Inquieta',
      reflection: '',
      capturedAt: '2026-06-02T08:00:00.000Z',
      moonPhase,
    },
    params: DAY,
    createdAt: '2026-06-02T08:00:00.000Z',
  })

const landedMoodOnly = (id: string): Models.MoodEntry => ({
  id,
  userId: 'u1',
  intensity: 4,
  moodSlot: 3,
  descriptor: 'Inquieta',
  reflection: '',
  capturedAt: '2026-06-02T08:00:00.000Z',
  weather: null,
  moonPhase,
  createdAt: '2026-06-02T08:00:01.000Z',
  updatedAt: '2026-06-02T08:00:01.000Z',
})

const timeoutError = () =>
  new HttpError({ code: 'TIMEOUT', message: 'The reply never came.', status: 0 })

const todayExistsError = () =>
  new HttpError({ code: 'TODAY_ALREADY_EXISTS', message: 'exists', status: 409 })

describe('[syncOutbox] BH: a mood-only save that landed is still a landed save', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
    mocks.getAuthState.mockReturnValue({ user: { id: 'u1' } })
  })

  it('BH-3: Given a mood-only replay whose reply was lost and the retry meets 409 for the very mood the server now holds, should settle the pending row with that entry and record the moment', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodOnlyItem('a'))
    mocks.post.mockRejectedValueOnce(timeoutError())

    await sync.syncOutbox()
    expect(store.outboxStore.all().map((item) => item.id)).toEqual(['a'])

    mocks.post.mockRejectedValueOnce(todayExistsError())
    const landed = landedMoodOnly('real-a')
    mocks.get.mockResolvedValue(landed)

    await sync.syncOutbox()

    expect(store.outboxStore.all()).toEqual([])
    expect(mocks.keepWordsAside).not.toHaveBeenCalled()
    expect(mocks.writeTodayEntryCache).toHaveBeenCalledWith(DAY.from, landed)
    expect(mocks.recordMomentToHealth).toHaveBeenCalledWith(landed)
  })
})
