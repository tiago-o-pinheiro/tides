import { beforeEach, describe, expect, it, vi } from 'vitest'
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
    getAuthState: vi.fn((): { user: { id: string } | null } => ({ user: { id: 'u1' } })),
    syncOutbox: vi.fn(async () => {}),
    markQuestionsSetKept: vi.fn(),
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

vi.mock('../auth', () => ({
  authStore: { getState: () => mocks.getAuthState() },
}))

vi.mock('./sync-manager', () => ({
  syncOutbox: () => mocks.syncOutbox(),
}))

vi.mock('../questions/questions-offer-record', () => ({
  markQuestionsSetKept: (userId: string) => mocks.markQuestionsSetKept(userId),
}))

type StoreModule = typeof import('./outbox-store')
type RecordModule = typeof import('./record-questions-response')

const load = async (): Promise<{ store: StoreModule; record: RecordModule }> => {
  vi.resetModules()
  const store = await import('./outbox-store')
  const record = await import('./record-questions-response')
  return { store, record }
}

const kept: Models.RecordQuestionResponseInput = {
  outcome: 'kept',
  itemSetVersion: 'items:1',
  consentVersion: 'consent:1',
  answers: [
    { itemId: 'tempo', kind: 'answered', optionId: 'full' },
    { itemId: 'weight', kind: 'passed' },
  ],
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.store.clear()
  mocks.getAuthState.mockReturnValue({ user: { id: 'u1' } })
})

describe('[recordQuestionsResponse]', () => {
  it('Given the keep press, should queue one response for the signed-in account and nudge the drain', async () => {
    const { store, record } = await load()

    record.recordQuestionsResponse(kept)

    expect(store.outboxStore.all()).toEqual([
      expect.objectContaining({ userId: 'u1', kind: 'questions-response', payload: kept }),
    ])
    expect(mocks.syncOutbox).toHaveBeenCalledOnce()
  })

  it('Given the keep press, should quiet the offer on this device rather than wait for the queue to drain — offline, the server answers days later and You would offer what was just finished', async () => {
    const { record } = await load()

    record.recordQuestionsResponse(kept)

    expect(mocks.markQuestionsSetKept).toHaveBeenCalledExactlyOnceWith('u1')
  })

  it('Given no signed-in account, should queue nothing and quiet nothing', async () => {
    const { store, record } = await load()
    mocks.getAuthState.mockReturnValue({ user: null })

    record.recordQuestionsResponse(kept)

    expect(store.outboxStore.all()).toEqual([])
    expect(mocks.syncOutbox).not.toHaveBeenCalled()
    expect(mocks.markQuestionsSetKept).not.toHaveBeenCalled()
  })

  it('Given the drain never ran, should hold the queued response across a rehydration', async () => {
    const first = await load()
    first.record.recordQuestionsResponse(kept)

    const second = await load()
    await second.store.outboxStore.hydrate()

    expect(second.store.outboxStore.all()).toEqual([
      expect.objectContaining({ kind: 'questions-response', payload: kept }),
    ])
  })

  it('Given a queued decline left on disk by an older build, should drop it on hydration rather than post an outcome the server no longer accepts', async () => {
    const first = await load()
    first.store.outboxStore.enqueue({
      id: 'legacy-1',
      userId: 'u1',
      kind: 'questions-response',
      payload: {
        ...kept,
        outcome: 'declined',
      } as unknown as Models.RecordQuestionResponseInput,
      createdAt: '2026-08-31T08:00:00.000Z',
    })

    const second = await load()
    await second.store.outboxStore.hydrate()

    expect(second.store.outboxStore.all()).toEqual([])
  })

  it('Given a stored response whose payload was corrupted, should drop it on hydration rather than post it', async () => {
    const first = await load()
    first.record.recordQuestionsResponse({
      ...kept,
      answers: [{ itemId: 'tempo' } as unknown as Models.QuestionAnswer],
    })

    const second = await load()
    await second.store.outboxStore.hydrate()

    expect(second.store.outboxStore.all()).toEqual([])
  })
})

