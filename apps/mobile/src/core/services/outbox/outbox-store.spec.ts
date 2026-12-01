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

const STORAGE_KEY = 'tides.outbox.v1'

type StoreModule = typeof import('./outbox-store')

const loadStore = async (): Promise<StoreModule> => {
  vi.resetModules()
  return import('./outbox-store')
}

const flushEncryptedWrite = async (): Promise<void> => {
  for (let index = 0; index < 20; index += 1) {
    await Promise.resolve()
  }
}

const moonPhase: Models.MoonPhaseSnapshot = { phase: 'waxing', illumination: 0.4 }

const CURRENT_VERSION = 2

const makeMoodItem = (id: string, clientEntryId = `pending:${id}`) =>
  ({
    id,
    userId: 'u1',
    kind: 'mood-create' as const,
    clientEntryId,
    payload: {
      intensity: 3,
      descriptor: 'steady',
      reflection: 'a quiet morning',
      capturedAt: '2026-06-02T08:00:00.000Z',
      moonPhase,
    },
    params: { from: '2026-06-02T00:00:00.000Z', to: '2026-06-03T00:00:00.000Z' },
    createdAt: '2026-06-02T08:00:00.000Z',
  })

const makeProfileItem = (id: string) =>
  ({
    id,
    userId: 'u1',
    kind: 'profile-patch' as const,
    payload: { birthDate: '1989-05-01' },
    createdAt: '2026-06-02T08:00:00.000Z',
  })

const DREAM_TEXT = 'every door opens onto the sea'

const makeDreamItem = (id: string) =>
  ({
    id,
    userId: 'u1',
    kind: 'dream-create' as const,
    clientDreamId: `pending:${id}`,
    payload: {
      moodSlot: 3,
      descriptor: 'calm',
      text: DREAM_TEXT,
      capturedAt: '2026-06-02T07:30:00.000Z',
    },
    params: { from: '2026-06-02T00:00:00.000Z', to: '2026-06-03T00:00:00.000Z' },
    createdAt: '2026-06-02T07:30:00.000Z',
  })

const writeEnvelope = (version: number, items: unknown[]): void => {
  mocks.store.set(STORAGE_KEY, JSON.stringify({ version, items }))
}

describe('[outboxStore]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
  })

  it.each([true, false])('round-trips a mood create with a thread attachment %s', async (attached) => {
    const writer = await loadStore()
    const item = makeMoodItem('resuming')
    const stored = attached ? {
      ...item,
      payload: { ...item.payload, resumesThreadId: 't1' },
      resumedThreadSourceEntryId: 'source-1',
    } : item
    writer.outboxStore.enqueue(stored)
    await flushEncryptedWrite()

    const reader = await loadStore()
    await reader.outboxStore.hydrate()
    expect(reader.outboxStore.peek()).toEqual(stored)
  })

  it('Given items enqueued, when peeked, should return the head in FIFO order', async () => {
    const { outboxStore } = await loadStore()
    outboxStore.enqueue(makeMoodItem('a'))
    outboxStore.enqueue(makeProfileItem('b'))

    expect(outboxStore.peek()?.id).toBe('a')
    expect(outboxStore.all().map((i) => i.id)).toEqual(['a', 'b'])
  })

  it('Given a queued item, when dequeued by id, should remove only that item', async () => {
    const { outboxStore } = await loadStore()
    outboxStore.enqueue(makeMoodItem('a'))
    outboxStore.enqueue(makeProfileItem('b'))

    outboxStore.dequeue('a')

    expect(outboxStore.all().map((i) => i.id)).toEqual(['b'])
    expect(outboxStore.peek()?.id).toBe('b')
  })

  it('Given a queued mood item, when updateById patches the payload, should rewrite it in place', async () => {
    const { outboxStore } = await loadStore()
    outboxStore.enqueue(makeMoodItem('a'))

    outboxStore.updateById('a', {
      payload: {
        intensity: 5,
        descriptor: 'turbulent',
        reflection: 'edited',
        capturedAt: '2026-06-02T08:00:00.000Z',
        moonPhase,
      },
    })

    const head = outboxStore.peek()
    expect(head?.kind).toBe('mood-create')
    expect(head && head.kind === 'mood-create' && head.payload.descriptor).toBe(
      'turbulent',
    )
    expect(head?.id).toBe('a')
  })

  it('Given enqueued items, when a fresh module hydrates, should restore the queue from storage', async () => {
    const writer = await loadStore()
    writer.outboxStore.enqueue(makeMoodItem('a'))
    writer.outboxStore.enqueue(makeProfileItem('b'))
    await flushEncryptedWrite()

    const reader = await loadStore()
    expect(reader.outboxStore.all()).toEqual([])
    await reader.outboxStore.hydrate()

    expect(reader.outboxStore.all().map((i) => i.id)).toEqual(['a', 'b'])
  })

  it('Given a blob with a mismatched version, when hydrated, should discard the queue', async () => {
    writeEnvelope(99, [makeMoodItem('a')])

    const { outboxStore } = await loadStore()
    await outboxStore.hydrate()

    expect(outboxStore.all()).toEqual([])
    expect(outboxStore.isEmpty()).toBe(true)
  })

  it('Given a corrupt blob, when hydrated, should discard the queue', async () => {
    mocks.store.set(STORAGE_KEY, '{not valid json')

    const { outboxStore } = await loadStore()
    await outboxStore.hydrate()

    expect(outboxStore.all()).toEqual([])
  })

  it('Given a blob with one malformed item, when hydrated, should keep only the valid items', async () => {
    writeEnvelope(CURRENT_VERSION, [makeMoodItem('a'), { id: 'bad', kind: 'nope' }])

    const { outboxStore } = await loadStore()
    await outboxStore.hydrate()

    expect(outboxStore.all().map((i) => i.id)).toEqual(['a'])
  })

  it('Given a legacy v1 blob, when hydrated, should discard the unscoped queue', async () => {
    writeEnvelope(1, [{ ...makeMoodItem('a'), userId: undefined }])

    const { outboxStore } = await loadStore()
    await outboxStore.hydrate()

    expect(outboxStore.all()).toEqual([])
    expect(outboxStore.isEmpty()).toBe(true)
  })

  it('Given a current-version item with no userId, when hydrated, should drop that item', async () => {
    writeEnvelope(CURRENT_VERSION, [{ ...makeMoodItem('a'), userId: undefined }, makeMoodItem('b')])

    const { outboxStore } = await loadStore()
    await outboxStore.hydrate()

    expect(outboxStore.all().map((i) => i.id)).toEqual(['b'])
  })

  it('Given a non-empty queue, when cleared, should empty the mirror and the storage key', async () => {
    const { outboxStore } = await loadStore()
    outboxStore.enqueue(makeMoodItem('a'))
    expect(outboxStore.isEmpty()).toBe(false)

    await outboxStore.clear()

    expect(outboxStore.all()).toEqual([])
    expect(outboxStore.isEmpty()).toBe(true)
    expect(mocks.removeItem).toHaveBeenCalledWith(STORAGE_KEY)
  })

  it('Given nextOutboxId, when called twice in the same tick, should produce distinct ids', async () => {
    const { nextOutboxId } = await loadStore()
    const first = nextOutboxId('pending')
    const second = nextOutboxId('pending')
    expect(first).not.toBe(second)
    expect(first.startsWith('pending:')).toBe(true)
  })
})

describe('[outboxStore] hydration races', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
  })

  const gateStorageRead = () => {
    const storedRaw = mocks.store.get(STORAGE_KEY) ?? null
    let release: ((value: string | null) => void) | null = null
    let fail: ((reason: Error) => void) | null = null
    const gate = new Promise<string | null>((resolve, reject) => {
      release = resolve
      fail = reject
    })
    mocks.getItem.mockImplementationOnce(async () => gate)
    return {
      release: () => release?.(storedRaw),
      fail: () => fail?.(new Error('storage unavailable')),
    }
  }

  it('Given an item enqueued while hydration is in flight, when hydration resolves, should keep both the stored and the pending item', async () => {
    const writer = await loadStore()
    writer.outboxStore.enqueue(makeMoodItem('stored'))
    await flushEncryptedWrite()

    const reader = await loadStore()
    const gate = gateStorageRead()
    const hydrating = reader.outboxStore.hydrate()
    reader.outboxStore.enqueue(makeProfileItem('pending'))
    gate.release()
    await hydrating

    expect(reader.outboxStore.all().map((item) => item.id)).toEqual(['stored', 'pending'])
  })

  it('Given an item enqueued while hydration is in flight, when hydration resolves, should persist the merged queue', async () => {
    const writer = await loadStore()
    writer.outboxStore.enqueue(makeMoodItem('stored'))
    await flushEncryptedWrite()

    const reader = await loadStore()
    const gate = gateStorageRead()
    const hydrating = reader.outboxStore.hydrate()
    reader.outboxStore.enqueue(makeProfileItem('pending'))
    gate.release()
    await hydrating
    await flushEncryptedWrite()

    const rehydrated = await loadStore()
    await rehydrated.outboxStore.hydrate()
    expect(rehydrated.outboxStore.all().map((item) => item.id)).toEqual(['stored', 'pending'])
  })

  it('Given a stored item and an in-memory item sharing an id, when hydration resolves, should keep the in-memory version once', async () => {
    const writer = await loadStore()
    writer.outboxStore.enqueue(makeProfileItem('onboarding-complete'))
    await flushEncryptedWrite()

    const reader = await loadStore()
    const gate = gateStorageRead()
    const hydrating = reader.outboxStore.hydrate()
    reader.outboxStore.enqueue({
      ...makeProfileItem('onboarding-complete'),
      payload: { astrologyEnabled: false },
    })
    gate.release()
    await hydrating

    const items = reader.outboxStore.all()
    expect(items.map((item) => item.id)).toEqual(['onboarding-complete'])
    expect(items[0]?.kind === 'profile-patch' && items[0].payload).toEqual({
      astrologyEnabled: false,
    })
  })

  it('Given the stored read fails, when an item was enqueued in flight, should keep the pending item rather than discarding it', async () => {
    const { outboxStore } = await loadStore()
    const gate = gateStorageRead()
    const hydrating = outboxStore.hydrate()
    outboxStore.enqueue(makeProfileItem('pending'))
    gate.fail()
    await hydrating

    expect(outboxStore.all().map((item) => item.id)).toEqual(['pending'])
  })

  it('Given the queue is cleared while hydration is in flight, when hydration resolves, should not restore the cleared items', async () => {
    const writer = await loadStore()
    writer.outboxStore.enqueue(makeMoodItem('stored'))
    await flushEncryptedWrite()

    const reader = await loadStore()
    const gate = gateStorageRead()
    const hydrating = reader.outboxStore.hydrate()
    await reader.outboxStore.clear()
    gate.release()
    await hydrating

    expect(reader.outboxStore.all()).toEqual([])
    expect(reader.outboxStore.isEmpty()).toBe(true)
  })
})

describe('[outboxStore] encryption', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
  })

  it('Given a legacy plaintext envelope in storage, when hydrated, should restore the queue immediately and migrate it to an encrypted blob', async () => {
    writeEnvelope(CURRENT_VERSION, [makeMoodItem('a')])
    const legacyRaw = mocks.store.get(STORAGE_KEY)

    const { outboxStore } = await loadStore()
    await outboxStore.hydrate()

    expect(outboxStore.all().map((item) => item.id)).toEqual(['a'])

    await flushEncryptedWrite()

    const migrated = mocks.store.get(STORAGE_KEY)
    expect(migrated).not.toBe(legacyRaw)
    expect(migrated?.startsWith('tides.enc.v1:')).toBe(true)
  })

  it('Given an enqueued item, when persisted, should store an encrypted blob rather than plaintext JSON', async () => {
    const { outboxStore } = await loadStore()
    outboxStore.enqueue(makeMoodItem('a'))

    await flushEncryptedWrite()

    const stored = mocks.store.get(STORAGE_KEY)
    expect(stored?.startsWith('tides.enc.v1:')).toBe(true)
  })

  it('Given an enqueued item, when a fresh module hydrates, should decrypt and restore the same queue', async () => {
    const writer = await loadStore()
    writer.outboxStore.enqueue(makeMoodItem('a'))
    await flushEncryptedWrite()

    const reader = await loadStore()
    await reader.outboxStore.hydrate()

    expect(reader.outboxStore.all().map((item) => item.id)).toEqual(['a'])
  })
})

describe('[outboxStore] the capture hour', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
  })

  it('Given a landed entry that carries a capture hour, should never write it to disk', async () => {
    const { outboxStore } = await loadStore()
    const { readEncryptedItem } = await import('../cache/encrypted-storage')
    outboxStore.enqueue({
      ...makeMoodItem('a'),
      landed: {
        id: 'e1',
        userId: 'u1',
        intensity: 3,
        descriptor: 'steady',
        reflection: 'a quiet morning',
        capturedAt: '2026-06-02T08:00:00.000Z',
        createdAt: '2026-06-02T08:00:01.000Z',
        updatedAt: '2026-06-02T08:00:01.000Z',
        captureLocalHour: 22,
      },
    })
    await flushEncryptedWrite()

    const plain = await readEncryptedItem({ getItem: mocks.getItem }, STORAGE_KEY)

    expect(plain).toContain('"id":"e1"')
    expect(plain).not.toContain('captureLocalHour')
  })
})

describe('[outboxStore] dreams', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
  })

  it('Given a dream saved offline, should never write its text to disk in the clear', async () => {
    const { outboxStore } = await loadStore()
    outboxStore.enqueue(makeDreamItem('d'))

    await flushEncryptedWrite()

    const stored = mocks.store.get(STORAGE_KEY)
    expect(stored?.startsWith('tides.enc.v1:')).toBe(true)
    expect(stored).not.toContain(DREAM_TEXT)
  })

  it('Given a queued dream, when a fresh module hydrates, should restore it whole', async () => {
    const writer = await loadStore()
    writer.outboxStore.enqueue(makeDreamItem('d'))
    await flushEncryptedWrite()

    const reader = await loadStore()
    await reader.outboxStore.hydrate()

    expect(reader.outboxStore.all()).toEqual([makeDreamItem('d')])
  })

  it('Given a stored dream item without its day or its text, when hydrated, should drop only that item', async () => {
    const { params: _params, ...withoutDay } = makeDreamItem('no-day')
    const withoutText = {
      ...makeDreamItem('no-text'),
      payload: { ...makeDreamItem('no-text').payload, text: undefined },
    }
    writeEnvelope(CURRENT_VERSION, [withoutDay, withoutText, makeDreamItem('ok')])

    const { outboxStore } = await loadStore()
    await outboxStore.hydrate()

    expect(outboxStore.all().map((item) => item.id)).toEqual(['ok'])
  })
})

describe('[outboxStore] a create that landed before its edit was sent', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
  })

  const landedEntry = (): Models.MoodEntry => ({
    id: 'real-a',
    userId: 'u1',
    intensity: 3,
    descriptor: 'steady',
    reflection: '',
    capturedAt: '2026-06-02T08:00:00.000Z',
    weather: null,
    moonPhase,
    createdAt: '2026-06-02T08:00:01.000Z',
    updatedAt: '2026-06-02T08:00:01.000Z',
  })

  it('Given the landed entry is recorded, when a fresh module hydrates, should restore it whole so a refused update can settle it', async () => {
    const writer = await loadStore()
    writer.outboxStore.enqueue({ ...makeMoodItem('a'), landed: landedEntry() })
    await flushEncryptedWrite()

    const reader = await loadStore()
    await reader.outboxStore.hydrate()

    expect(reader.outboxStore.all()).toEqual([{ ...makeMoodItem('a'), landed: landedEntry() }])
  })

  it('Given a landed record that holds only an id and its words, when hydrated, should keep the item but not the partial entry', async () => {
    writeEnvelope(CURRENT_VERSION, [{ ...makeMoodItem('a'), landed: { id: 'real-a', reflection: '' } }])

    const { outboxStore } = await loadStore()
    await outboxStore.hydrate()

    expect(outboxStore.all()).toEqual([makeMoodItem('a')])
  })
})
