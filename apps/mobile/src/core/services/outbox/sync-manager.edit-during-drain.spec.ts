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

const ADDED_LATER = 'Las palabras que añadí después.'

const moodItem = (id: string, reflection: string) =>
  ({
    id,
    userId: 'u1',
    kind: 'mood-create' as const,
    clientEntryId: `pending:${id}`,
    payload: {
      intensity: 2,
      moodSlot: 2,
      descriptor: 'steady',
      reflection,
      capturedAt: '2026-06-02T08:00:00.000Z',
      moonPhase,
    },
    params: DAY,
    createdAt: '2026-06-02T08:00:00.000Z',
  })

const serverMoodEntry = (id: string, reflection: string): Models.MoodEntry => ({
  id,
  userId: 'u1',
  intensity: 2,
  moodSlot: 2,
  descriptor: 'steady',
  reflection,
  capturedAt: '2026-06-02T08:00:00.000Z',
  weather: null,
  moonPhase,
  createdAt: '2026-06-02T08:00:01.000Z',
  updatedAt: '2026-06-02T08:00:01.000Z',
})

const timeoutError = () =>
  new HttpError({ code: 'TIMEOUT', message: 'The reply never came.', status: 0 })

const pastEntryLockedError = () =>
  new HttpError({ code: 'PAST_ENTRY_LOCKED', message: 'Past entries cannot be edited.', status: 403 })

const deferred = <T,>() => {
  let resolve!: (value: T) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<T>((settle, fail) => {
    resolve = settle
    reject = fail
  })
  return { promise, resolve, reject }
}

type MoodCreate = ReturnType<typeof moodItem>

const editWhileThePostIsInFlight = async (store: StoreModule, sync: SyncModule): Promise<void> => {
  store.outboxStore.enqueue(moodItem('a', ''))
  const reply = deferred<Models.MoodEntry>()
  mocks.post.mockImplementationOnce(() => reply.promise)

  const draining = sync.syncOutbox()
  await Promise.resolve()
  expect(mocks.post).toHaveBeenCalledTimes(1)

  const queued = store.outboxStore.all().find((item) => item.id === 'a') as MoodCreate
  store.outboxStore.updateById('a', { payload: { ...queued.payload, reflection: ADDED_LATER } })

  reply.resolve(serverMoodEntry('real-a', ''))
  await draining
}

describe('[syncOutbox] an edit to a queued entry while its POST is in flight', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
    mocks.getAuthState.mockReturnValue({ user: { id: 'u1' } })
    mocks.keepWordsAside.mockResolvedValue(true)
  })

  it('Given the words changed while the old payload was being sent, should send them as an update to the entry just created and only then let the item go', async () => {
    const { store, sync } = await load()
    mocks.patch.mockResolvedValueOnce(serverMoodEntry('real-a', ADDED_LATER))

    await editWhileThePostIsInFlight(store, sync)

    expect(mocks.patch).toHaveBeenCalledTimes(1)
    const [path, body, options] = mocks.patch.mock.calls[0] as [string, Models.UpdateMoodEntryInput, { params: unknown }]
    expect(path).toBe('/mood-entries/real-a')
    expect(body).toMatchObject({ reflection: ADDED_LATER, intensity: 2, moodSlot: 2, descriptor: 'steady' })
    expect(options.params).toEqual(DAY)
    expect(mocks.post).toHaveBeenCalledTimes(1)
    expect(store.outboxStore.all()).toEqual([])
    expect(mocks.writeTodayEntryCache.mock.calls.at(-1)?.[1]?.reflection).toBe(ADDED_LATER)
    expect(mocks.writeTodayEntryCache.mock.calls.every(([, entry]) => entry.reflection === ADDED_LATER)).toBe(true)
    expect(mocks.keepWordsAside).not.toHaveBeenCalled()
  })

  it('Given the update cannot reach the server, should keep the words queued as an update, and the next drain should update the entry instead of creating a second one', async () => {
    const { store, sync } = await load()
    mocks.patch.mockRejectedValueOnce(timeoutError())

    await editWhileThePostIsInFlight(store, sync)

    expect(store.outboxStore.all().map((item) => item.id)).toEqual(['a'])
    expect(mocks.writeTodayEntryCache).not.toHaveBeenCalled()

    mocks.patch.mockResolvedValueOnce(serverMoodEntry('real-a', ADDED_LATER))
    await sync.syncOutbox()

    expect(mocks.post).toHaveBeenCalledTimes(1)
    expect(mocks.patch).toHaveBeenCalledTimes(2)
    expect(mocks.patch.mock.calls[1]?.[0]).toBe('/mood-entries/real-a')
    expect(store.outboxStore.all()).toEqual([])
    expect(mocks.writeTodayEntryCache.mock.calls.at(-1)?.[1]?.reflection).toBe(ADDED_LATER)
  })

  it('Given the update is refused because that day has closed, should set the words aside for that day and let the item go', async () => {
    const { store, sync } = await load()
    mocks.patch.mockRejectedValueOnce(pastEntryLockedError())

    await editWhileThePostIsInFlight(store, sync)

    expect(mocks.keepWordsAside).toHaveBeenCalledTimes(1)
    expect(mocks.keepWordsAside.mock.calls[0]?.[0]).toMatchObject({
      id: 'a',
      userId: 'u1',
      from: DAY.from,
      to: DAY.to,
      note: ADDED_LATER,
      moment: { intensity: 2, descriptor: 'steady', moodSlot: 2 },
    })
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given the refused words could not be stored on the phone, should keep the item rather than drop words never sent', async () => {
    const { store, sync } = await load()
    mocks.patch.mockRejectedValueOnce(pastEntryLockedError())
    mocks.keepWordsAside.mockResolvedValueOnce(false)

    await editWhileThePostIsInFlight(store, sync)

    expect(store.outboxStore.all().map((item) => item.id)).toEqual(['a'])
  })

  it('Given a second edit lands while the update is in flight, should send that one too before letting the item go', async () => {
    const { store, sync } = await load()
    const SECOND = `${ADDED_LATER} Y algo más.`
    const update = deferred<Models.MoodEntry>()
    mocks.patch.mockImplementationOnce(() => update.promise)
    mocks.patch.mockResolvedValueOnce(serverMoodEntry('real-a', SECOND))

    store.outboxStore.enqueue(moodItem('a', ''))
    const reply = deferred<Models.MoodEntry>()
    mocks.post.mockImplementationOnce(() => reply.promise)
    const draining = sync.syncOutbox()
    await Promise.resolve()
    const queued = store.outboxStore.all().find((item) => item.id === 'a') as MoodCreate
    store.outboxStore.updateById('a', { payload: { ...queued.payload, reflection: ADDED_LATER } })
    reply.resolve(serverMoodEntry('real-a', ''))
    for (let index = 0; index < 10 && mocks.patch.mock.calls.length === 0; index += 1) await Promise.resolve()
    expect(mocks.patch).toHaveBeenCalledTimes(1)

    const edited = store.outboxStore.all().find((item) => item.id === 'a') as MoodCreate
    store.outboxStore.updateById('a', { payload: { ...edited.payload, reflection: SECOND } })
    update.resolve(serverMoodEntry('real-a', ADDED_LATER))
    await draining

    expect(mocks.patch).toHaveBeenCalledTimes(2)
    expect((mocks.patch.mock.calls[1]?.[1] as Models.UpdateMoodEntryInput).reflection).toBe(SECOND)
    expect(store.outboxStore.all()).toEqual([])
    expect(mocks.writeTodayEntryCache.mock.calls.at(-1)?.[1]?.reflection).toBe(SECOND)
  })

  it('Given nothing changed while the POST was in flight, should settle the created entry exactly as before', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a', 'Lo de siempre.'))
    mocks.post.mockResolvedValueOnce(serverMoodEntry('real-a', 'Lo de siempre.'))

    await sync.syncOutbox()

    expect(mocks.patch).not.toHaveBeenCalled()
    expect(store.outboxStore.all()).toEqual([])
    expect(mocks.writeTodayEntryCache.mock.calls.at(-1)?.[1]?.id).toBe('real-a')
  })
})

describe('[syncOutbox] an edit while the POST is in flight, then the day already has its entry', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
    mocks.getAuthState.mockReturnValue({ user: { id: 'u1' } })
    mocks.keepWordsAside.mockResolvedValue(true)
  })

  it('Given the POST is refused as a second entry for the day, should set aside the newest words, not the words that were sent', async () => {
    const { store, sync } = await load()
    const SENT = 'Lo primero.'
    const NEWEST = `${SENT} Y lo que añadí después.`
    store.outboxStore.enqueue(moodItem('a', SENT))
    const reply = deferred<Models.MoodEntry>()
    mocks.post.mockImplementationOnce(() => reply.promise)
    mocks.get.mockResolvedValueOnce(serverMoodEntry('other', 'Otra cosa.'))

    const draining = sync.syncOutbox()
    await Promise.resolve()
    const queued = store.outboxStore.all().find((item) => item.id === 'a') as MoodCreate
    store.outboxStore.updateById('a', { payload: { ...queued.payload, reflection: NEWEST } })
    reply.reject(new HttpError({ code: 'TODAY_ALREADY_EXISTS', message: 'Already there.', status: 409 }))
    await draining

    expect(mocks.keepWordsAside).toHaveBeenCalledTimes(1)
    expect(mocks.keepWordsAside.mock.calls[0]?.[0]).toMatchObject({ id: 'a', note: NEWEST })
    expect(store.outboxStore.all()).toEqual([])
  })
})

const pendingRow = (reflection: string): Models.MoodEntry => ({ ...serverMoodEntry('pending:a', reflection), id: 'pending:a' })

const readingDrops = (): unknown[][] =>
  mocks.invalidateQueries.mock.calls.filter(([key]) => Array.isArray(key) && key[0] === 'insight')

describe('[syncOutbox] the reading and the pending row once the queued edit drains', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
    mocks.getAuthState.mockReturnValue({ user: { id: 'u1' } })
    mocks.keepWordsAside.mockResolvedValue(true)
    mocks.getQueryData.mockReset()
    mocks.journeyRead.mockReset()
  })

  it('Given the update brought the first words to the wordless entry just created, should drop its wordless reading and signal the reading for that entry', async () => {
    const { store, sync } = await load()
    mocks.patch.mockResolvedValueOnce(serverMoodEntry('real-a', ADDED_LATER))

    await editWhileThePostIsInFlight(store, sync)

    expect(readingDrops()).toEqual([[['insight', 'real-a']]])
    expect(mocks.signalInsightReconcile).toHaveBeenCalledWith('real-a')
  })

  it('Given the update only added to words the entry already had, should keep its reading and still signal it', async () => {
    const { store, sync } = await load()
    const FIRST = 'Lo de esta mañana.'
    store.outboxStore.enqueue(moodItem('a', FIRST))
    const reply = deferred<Models.MoodEntry>()
    mocks.post.mockImplementationOnce(() => reply.promise)
    mocks.patch.mockResolvedValueOnce(serverMoodEntry('real-a', `${FIRST} ${ADDED_LATER}`))
    const draining = sync.syncOutbox()
    await Promise.resolve()
    const queued = store.outboxStore.all().find((item) => item.id === 'a') as MoodCreate
    store.outboxStore.updateById('a', { payload: { ...queued.payload, reflection: `${FIRST} ${ADDED_LATER}` } })
    reply.resolve(serverMoodEntry('real-a', FIRST))
    await draining

    expect(mocks.patch).toHaveBeenCalledTimes(1)
    expect(readingDrops()).toEqual([])
    expect(mocks.signalInsightReconcile).toHaveBeenCalledWith('real-a')
  })

  it('Given the first words were sent and a second edit followed them, should still drop the wordless reading', async () => {
    const { store, sync } = await load()
    const SECOND = `${ADDED_LATER} Y algo más.`
    const update = deferred<Models.MoodEntry>()
    mocks.patch.mockImplementationOnce(() => update.promise)
    mocks.patch.mockResolvedValueOnce(serverMoodEntry('real-a', SECOND))

    store.outboxStore.enqueue(moodItem('a', ''))
    const reply = deferred<Models.MoodEntry>()
    mocks.post.mockImplementationOnce(() => reply.promise)
    const draining = sync.syncOutbox()
    await Promise.resolve()
    const queued = store.outboxStore.all().find((item) => item.id === 'a') as MoodCreate
    store.outboxStore.updateById('a', { payload: { ...queued.payload, reflection: ADDED_LATER } })
    reply.resolve(serverMoodEntry('real-a', ''))
    for (let index = 0; index < 10 && mocks.patch.mock.calls.length === 0; index += 1) await Promise.resolve()
    const edited = store.outboxStore.all().find((item) => item.id === 'a') as MoodCreate
    store.outboxStore.updateById('a', { payload: { ...edited.payload, reflection: SECOND } })
    update.resolve(serverMoodEntry('real-a', ADDED_LATER))
    await draining

    expect(mocks.patch).toHaveBeenCalledTimes(2)
    expect(readingDrops()).toEqual([[['insight', 'real-a']]])
    expect(mocks.signalInsightReconcile).toHaveBeenCalledWith('real-a')
  })

  it('Given the update was refused after the create landed, should put the landed entry where the pending row was, in the Journey list and in today’s cache, and signal its reading', async () => {
    const { store, sync } = await load()
    mocks.journeyRead.mockReturnValue([pendingRow(ADDED_LATER), serverMoodEntry('older', 'Otro día.')])
    mocks.patch.mockRejectedValueOnce(pastEntryLockedError())

    await editWhileThePostIsInFlight(store, sync)

    const written = mocks.journeyWrite.mock.calls.at(-1)?.[0] as Models.MoodEntry[]
    expect(written.map((entry) => entry.id)).toEqual(['real-a', 'older'])
    expect(written[0]).toEqual(serverMoodEntry('real-a', ''))
    expect(mocks.setQueryData).toHaveBeenCalledWith(['mood-entries', 'today', DAY.from], expect.objectContaining({ id: 'real-a' }))
    expect(mocks.writeTodayEntryCache).toHaveBeenCalledWith(DAY.from, expect.objectContaining({ id: 'real-a', reflection: '' }))
    expect(mocks.signalInsightReconcile).toHaveBeenCalledWith('real-a')
    expect(readingDrops()).toEqual([])
    expect(mocks.keepWordsAside).toHaveBeenCalledWith(expect.objectContaining({ note: ADDED_LATER }))
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given the update was refused after the create landed, should hand the entry that landed to Health once', async () => {
    const { store, sync } = await load()
    mocks.patch.mockRejectedValueOnce(pastEntryLockedError())

    await editWhileThePostIsInFlight(store, sync)

    expect(mocks.recordMomentToHealth).toHaveBeenCalledTimes(1)
    expect(mocks.recordMomentToHealth).toHaveBeenCalledWith(expect.objectContaining({ id: 'real-a' }))
  })

  it('Given the refused words could not be stored, should leave the pending row and today’s cache as they were', async () => {
    const { store, sync } = await load()
    mocks.journeyRead.mockReturnValue([pendingRow(ADDED_LATER)])
    mocks.patch.mockRejectedValueOnce(pastEntryLockedError())
    mocks.keepWordsAside.mockResolvedValueOnce(false)

    await editWhileThePostIsInFlight(store, sync)

    expect(mocks.journeyWrite).not.toHaveBeenCalled()
    expect(mocks.writeTodayEntryCache).not.toHaveBeenCalled()
    expect(store.outboxStore.all().map((item) => item.id)).toEqual(['a'])
  })

  it('Given sign-out lands before a refused update is set aside, should keep the words but seed nothing into the next session', async () => {
    const { store, sync } = await load()
    mocks.journeyRead.mockReturnValue([pendingRow(ADDED_LATER)])
    mocks.patch.mockImplementationOnce(async () => {
      mocks.getAuthState.mockReturnValue({ user: { id: 'u2' } })
      throw pastEntryLockedError()
    })

    await editWhileThePostIsInFlight(store, sync)

    expect(mocks.keepWordsAside).toHaveBeenCalledWith(expect.objectContaining({ userId: 'u1', note: ADDED_LATER }))
    expect(mocks.journeyWrite).not.toHaveBeenCalled()
    expect(mocks.writeTodayEntryCache).not.toHaveBeenCalled()
    expect(mocks.signalInsightReconcile).not.toHaveBeenCalled()
  })
})
