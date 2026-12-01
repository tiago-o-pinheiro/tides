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
    withdrawal: null as { userId: string; withdrawnAt: string } | null,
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
    keepDreamWordsAside: vi.fn(async (_words: unknown) => true),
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
  keepDreamWordsAside: (words: unknown) => mocks.keepDreamWordsAside(words),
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

const moodItem = (id: string, userId = 'u1') =>
  ({
    id,
    userId,
    kind: 'mood-create' as const,
    clientEntryId: `pending:${id}`,
    payload: {
      intensity: 2,
      moodSlot: 2,
      descriptor: 'steady',
      reflection: 'note',
      capturedAt: '2026-06-02T08:00:00.000Z',
      moonPhase,
    },
    params: { from: '2026-06-02T00:00:00.000Z', to: '2026-06-03T00:00:00.000Z' },
    createdAt: '2026-06-02T08:00:00.000Z',
  })

const questionsItem = (id: string, userId = 'u1') =>
  ({
    id,
    userId,
    kind: 'questions-response' as const,
    payload: {
      outcome: 'kept' as const,
      itemSetVersion: 'items:1',
      consentVersion: 'consent:1',
      answers: [
        { itemId: 'tempo', kind: 'answered' as const, optionId: 'full' },
        { itemId: 'weight', kind: 'passed' as const },
      ],
    },
    createdAt: '2026-08-31T08:00:00.000Z',
  })

const dreamItem = (id: string, userId = 'u1') =>
  ({
    id,
    userId,
    kind: 'dream-create' as const,
    clientDreamId: `pending:${id}`,
    payload: {
      moodSlot: 3,
      descriptor: 'calm',
      text: 'every door opens onto the sea',
      capturedAt: '2026-06-02T07:30:00.000Z',
    },
    params: { from: '2026-06-02T00:00:00.000Z', to: '2026-06-03T00:00:00.000Z' },
    createdAt: '2026-06-02T07:30:00.000Z',
  })

const serverDream = (id: string): Models.DreamEntry => ({
  id,
  userId: 'u1',
  localDayKey: '2026-06-02',
  capturedAt: '2026-06-02T07:30:00.000Z',
  moodSlot: 3,
  descriptor: 'calm',
  text: 'every door opens onto the sea',
  createdAt: '2026-06-02T07:30:01.000Z',
  updatedAt: '2026-06-02T07:30:01.000Z',
})

const dreamExistsError = () =>
  new HttpError({ code: 'DREAM_ALREADY_EXISTS', message: 'exists', status: 409 })

const serverQuestionsState = (): Models.QuestionsState => ({
  holdsAnswers: true,
  answeredItemCount: 1,
  respondedAt: '2026-08-31T08:00:01.000Z',
  consentStanding: 'granted',
  consentDecidedAt: '2026-08-30T08:00:00.000Z',
  consentVersion: 'consent:2',
})

const profileItem = (id: string, userId = 'u1') =>
  ({
    id,
    userId,
    kind: 'profile-patch' as const,
    payload: { birthDate: '1989-05-01' },
    createdAt: '2026-06-02T08:00:00.000Z',
  })

const onboardingItem = () => ({
  ...profileItem('onboarding-complete'),
  payload: { onboardedAt: true },
})

const serverMoodEntry = (id: string): Models.MoodEntry => ({
  id,
  userId: 'u1',
  intensity: 2,
  descriptor: 'steady',
  reflection: 'note',
  capturedAt: '2026-06-02T08:00:00.000Z',
  weather: null,
  moonPhase,
  createdAt: '2026-06-02T08:00:01.000Z',
  updatedAt: '2026-06-02T08:00:01.000Z',
})

const serverUser = (): Models.User =>
  ({ id: 'u1', onboardedAt: '2026-06-02T08:00:01.000Z' }) as Models.User

const networkError = () =>
  new HttpError({ code: 'NETWORK_ERROR', message: "Couldn't reach Tides.", status: 0 })

const validationError = () =>
  new HttpError({ code: 'VALIDATION_ERROR', message: 'bad', status: 400 })

const todayExistsError = () =>
  new HttpError({ code: 'TODAY_ALREADY_EXISTS', message: 'exists', status: 409 })

const unauthorizedError = () =>
  new HttpError({ code: 'UNAUTHORIZED', message: 'token expired', status: 401 })

const serverError = () =>
  new HttpError({ code: 'INTERNAL', message: 'boom', status: 500 })

const consentMissingError = () =>
  new HttpError({
    code: 'QUESTIONS_CONSENT_MISSING',
    message: 'These questions have not been consented to.',
    status: 403,
  })

const forbiddenError = () =>
  new HttpError({ code: 'FORBIDDEN', message: 'not allowed', status: 403 })

describe('[syncOutbox]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
    mocks.getAuthState.mockReturnValue({ user: { id: 'u1' } })
    mocks.del.mockResolvedValue(undefined)
    mocks.withdrawal = null
  })

  it('posts a queued attachment and invalidates its kept thread and source only after landing', async () => {
    const { store, sync } = await load()
    const item = moodItem('resuming')
    store.outboxStore.enqueue({
      ...item,
      payload: { ...item.payload, resumesThreadId: 't1' },
      resumedThreadSourceEntryId: 'source-1',
    })
    let finish!: (entry: Models.MoodEntry) => void
    mocks.post.mockImplementationOnce(() => new Promise<Models.MoodEntry>((resolve) => { finish = resolve }))
    const draining = sync.syncOutbox()
    expect(mocks.post).toHaveBeenCalledWith('/mood-entries', expect.objectContaining({ resumesThreadId: 't1' }), { params: item.params })
    expect(mocks.invalidateQueries).not.toHaveBeenCalledWith(['kept-thread', 'u1'])
    finish(serverMoodEntry('real-resuming'))
    await draining
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['kept-thread', 'u1'])
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['day-extras', 'source-1'])
  })

  it('omits the create-only attachment when replaying a landed item as PATCH', async () => {
    const { store, sync } = await load()
    const item = moodItem('resuming')
    store.outboxStore.enqueue({
      ...item,
      landed: serverMoodEntry('real-resuming'),
      payload: { ...item.payload, resumesThreadId: 't1' },
      resumedThreadSourceEntryId: 'source-1',
    })
    mocks.patch.mockResolvedValueOnce(serverMoodEntry('real-resuming'))
    await sync.syncOutbox()
    expect(mocks.post).not.toHaveBeenCalled()
    expect(mocks.patch.mock.calls[0]![1]).not.toHaveProperty('resumesThreadId')
    expect(mocks.invalidateQueries).not.toHaveBeenCalledWith(['kept-thread', 'u1'])
  })

  it('invalidates an attachment when replay discovers its create already landed', async () => {
    const { store, sync } = await load()
    const item = moodItem('resuming')
    store.outboxStore.enqueue({
      ...item,
      payload: { ...item.payload, resumesThreadId: 't1' },
      resumedThreadSourceEntryId: 'source-1',
    })
    mocks.post.mockRejectedValueOnce(todayExistsError())
    mocks.get.mockResolvedValueOnce({ ...serverMoodEntry('real-resuming'), moodSlot: 2 })
    await sync.syncOutbox()
    expect(store.outboxStore.all()).toEqual([])
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['kept-thread', 'u1'])
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['day-extras', 'source-1'])
  })

  it('Given two queued items, when drained successfully, should replay them in FIFO order and empty the queue', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    store.outboxStore.enqueue(profileItem('b'))
    mocks.post.mockResolvedValue(serverMoodEntry('real-a'))
    mocks.patch.mockResolvedValue(serverUser())

    await sync.syncOutbox()

    expect(mocks.post).toHaveBeenCalledTimes(1)
    expect(mocks.patch).toHaveBeenCalledTimes(1)
    const postOrder = mocks.post.mock.invocationCallOrder[0] ?? 0
    const patchOrder = mocks.patch.mock.invocationCallOrder[0] ?? 0
    expect(postOrder).toBeLessThan(patchOrder)
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given a successful mood replay, when reconciled, should seed caches and signal the insight poller for the real id', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    mocks.post.mockResolvedValue(serverMoodEntry('real-a'))

    await sync.syncOutbox()

    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['mood-entries'])
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['echoes-overview', 'u1'])
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['open-threads', 'u1'])
    expect(mocks.setQueryData).toHaveBeenCalledWith(
      ['mood-entries', 'today', '2026-06-02T00:00:00.000Z'],
      expect.objectContaining({ id: 'real-a' }),
    )
    expect(mocks.writeTodayEntryCache).toHaveBeenCalledWith(
      '2026-06-02T00:00:00.000Z',
      expect.objectContaining({ id: 'real-a' }),
    )
    expect(mocks.signalInsightReconcile).toHaveBeenCalledWith('real-a')
    expect(mocks.signalWeeklyReflectionMayBeDue).toHaveBeenCalledTimes(1)
  })

  it('Given a mood saved offline, when replayed, should start the wait under the real id at the moment the server received it', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      const { store, sync } = await load()
      const clock = await import('../../../modules/tides/hooks/reading-wait-clock')
      store.outboxStore.enqueue(moodItem('a'))
      vi.setSystemTime(new Date('2026-06-02T18:00:00.000Z'))
      mocks.post.mockResolvedValue(serverMoodEntry('real-a'))

      await sync.syncOutbox()

      expect(clock.readingRequestedAt('real-a')).toBe(new Date('2026-06-02T18:00:00.000Z').getTime())
      expect(clock.readingRequestedAt('pending:a')).toBeUndefined()
    } finally {
      vi.useRealTimers()
    }
  })

  it('Given a queued mood create that the server acknowledged, should hand the real entry to Health, never the pending id', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    mocks.post.mockResolvedValue(serverMoodEntry('real-a'))

    await sync.syncOutbox()

    expect(mocks.recordMomentToHealth).toHaveBeenCalledTimes(1)
    expect(mocks.recordMomentToHealth).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'real-a' }),
    )
  })

  it('Given a queued mood create that carries no chosen moodSlot, should hand nothing to Health', async () => {
    const { store, sync } = await load()
    const { moodSlot: _slot, ...payload } = moodItem('a').payload
    store.outboxStore.enqueue({ ...moodItem('a'), payload })
    mocks.post.mockResolvedValue(serverMoodEntry('real-a'))

    await sync.syncOutbox()

    expect(mocks.recordMomentToHealth).not.toHaveBeenCalled()
  })

  it('Given the server refuses the queued mood create, should hand nothing to Health', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    mocks.post.mockRejectedValue(validationError())

    await sync.syncOutbox()

    expect(mocks.recordMomentToHealth).not.toHaveBeenCalled()
  })

  it('Given a pending entry in the Journey list, when its create reconciles, should replace it with the real row in place and write through to disk', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    const older = serverMoodEntry('older')
    const pending = { ...serverMoodEntry('pending:a'), id: 'pending:a' }
    mocks.getQueryData.mockReturnValue([pending, older])
    mocks.post.mockResolvedValue(serverMoodEntry('real-a'))

    await sync.syncOutbox()

    expect(mocks.setQueryData).toHaveBeenCalledWith(
      ['mood-entries', 'u1'],
      [expect.objectContaining({ id: 'real-a' }), expect.objectContaining({ id: 'older' })],
    )
    expect(mocks.journeyWrite).toHaveBeenCalledWith(
      [expect.objectContaining({ id: 'real-a' }), expect.objectContaining({ id: 'older' })],
    )
  })

  it('Given the live list is empty but the mirror holds the pending entry, when reconciled, should fall back to the mirror and replace it', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    mocks.getQueryData.mockReturnValue(undefined)
    mocks.journeyRead.mockReturnValue([{ ...serverMoodEntry('pending:a'), id: 'pending:a' }])
    mocks.post.mockResolvedValue(serverMoodEntry('real-a'))

    await sync.syncOutbox()

    expect(mocks.journeyWrite).toHaveBeenCalledWith([
      expect.objectContaining({ id: 'real-a' }),
    ])
  })

  it('Given a successful profile replay, when reconciled, should set the authed user and write the user cache', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(profileItem('b'))
    mocks.patch.mockResolvedValue(serverUser())

    await sync.syncOutbox()

    expect(mocks.setAuthed).toHaveBeenCalledWith(expect.objectContaining({ id: 'u1' }))
    expect(mocks.writeUserCache).toHaveBeenCalledWith(expect.objectContaining({ id: 'u1' }))
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given onboarding completion succeeds, should PATCH once and remove its safety item only after success', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(onboardingItem())
    let resolvePatch: (user: Models.User) => void = () => {}
    mocks.patch.mockImplementation(() => new Promise<Models.User>((resolve) => {
      resolvePatch = resolve
    }))

    const draining = sync.syncOutbox()
    expect(store.outboxStore.all()).toEqual([onboardingItem()])
    resolvePatch(serverUser())
    await draining

    expect(mocks.patch).toHaveBeenCalledExactlyOnceWith('/me', { onboardedAt: true })
    expect(store.outboxStore.all()).toEqual([])
    expect(mocks.setAuthed).toHaveBeenCalledWith(serverUser())
    expect(mocks.writeUserCache).toHaveBeenCalledWith(serverUser())
  })

  it.each([
    ['network', networkError],
    ['server 5xx', serverError],
    ['server 4xx', validationError],
  ])('Given onboarding completion meets a %s failure, should keep one safety item for a later retry', async (_kind, error) => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(onboardingItem())
    mocks.patch.mockRejectedValueOnce(error()).mockResolvedValue(serverUser())

    await sync.syncOutbox()

    expect(mocks.patch).toHaveBeenCalledOnce()
    expect(store.outboxStore.all()).toEqual([onboardingItem()])
    expect(mocks.setAuthed).not.toHaveBeenCalled()

    await sync.syncOutbox()

    expect(mocks.patch).toHaveBeenCalledTimes(2)
    expect(store.outboxStore.all()).toEqual([])
    expect(mocks.setAuthed).toHaveBeenCalledWith(serverUser())
  })

  it('Given a failed onboarding item precedes a reflection, should leave completion queued and still send the reflection', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(onboardingItem())
    store.outboxStore.enqueue(moodItem('reflection'))
    mocks.patch.mockRejectedValue(validationError())
    mocks.post.mockResolvedValue(serverMoodEntry('real-reflection'))

    await sync.syncOutbox()

    expect(mocks.patch).toHaveBeenCalledOnce()
    expect(mocks.post).toHaveBeenCalledOnce()
    expect(store.outboxStore.all()).toEqual([onboardingItem()])
  })

  it('Given onboarding failed before relaunch, should hydrate the safety item and reconcile a later success', async () => {
    const first = await load()
    first.store.outboxStore.enqueue(onboardingItem())
    mocks.patch.mockRejectedValueOnce(serverError())
    await first.sync.syncOutbox()
    await vi.waitFor(() => expect(mocks.store.has('tides.outbox.v1')).toBe(true))

    const second = await load()
    await second.store.outboxStore.hydrate()
    expect(second.store.outboxStore.all()).toEqual([onboardingItem()])

    mocks.patch.mockResolvedValue(serverUser())
    await second.sync.syncOutbox()

    expect(second.store.outboxStore.all()).toEqual([])
    expect(mocks.setAuthed).toHaveBeenCalledWith(serverUser())
  })

  it('Given a network failure mid-drain, when draining, should stop and leave the queue intact', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    store.outboxStore.enqueue(profileItem('b'))
    mocks.post.mockRejectedValue(networkError())

    await sync.syncOutbox()

    expect(mocks.patch).not.toHaveBeenCalled()
    expect(store.outboxStore.all().map((i) => i.id)).toEqual(['a', 'b'])
  })

  it('Given a permanent (validation) failure, when draining, should drop the item and continue', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    store.outboxStore.enqueue(profileItem('b'))
    mocks.post.mockRejectedValue(validationError())
    mocks.patch.mockResolvedValue(serverUser())

    await sync.syncOutbox()

    expect(mocks.patch).toHaveBeenCalledTimes(1)
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given a 401 mid-drain (transient token-refresh failure), when draining, should stop and keep the item queued', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    store.outboxStore.enqueue(profileItem('b'))
    mocks.post.mockRejectedValue(unauthorizedError())

    await sync.syncOutbox()

    expect(mocks.patch).not.toHaveBeenCalled()
    expect(store.outboxStore.all().map((i) => i.id)).toEqual(['a', 'b'])
  })

  it('Given a 5xx mid-drain, when draining, should stop and keep the item queued', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    mocks.post.mockRejectedValue(serverError())

    await sync.syncOutbox()

    expect(store.outboxStore.all().map((i) => i.id)).toEqual(['a'])
  })

  it("Given a 409 on a mood replay, when draining, should keep the words on that day's page before letting the item go", async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    mocks.post.mockRejectedValue(todayExistsError())
    mocks.get.mockResolvedValueOnce({ ...serverMoodEntry('real-a'), reflection: 'lo de esta mañana' })
    const stillQueuedWhenKept: boolean[] = []
    mocks.keepWordsAside.mockImplementationOnce(async () => {
      stillQueuedWhenKept.push(store.outboxStore.all().some((item) => item.id === 'a'))
      return true
    })

    await sync.syncOutbox()

    expect(mocks.keepWordsAside).toHaveBeenCalledWith({
      id: 'a',
      userId: 'u1',
      from: '2026-06-02T00:00:00.000Z',
      to: '2026-06-03T00:00:00.000Z',
      note: 'note',
      moment: { intensity: 2, descriptor: 'steady', moodSlot: 2 },
    })
    expect(stillQueuedWhenKept).toEqual([true])
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['mood-entries'])
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given a 409 on a mood replay saved without a mood slot, should keep the mood word and intensity she chose with the words', async () => {
    const { store, sync } = await load()
    const slotless = moodItem('a')
    const { moodSlot: _droppedSlot, ...payloadWithoutSlot } = slotless.payload
    store.outboxStore.enqueue({ ...slotless, payload: payloadWithoutSlot })
    mocks.post.mockRejectedValue(todayExistsError())

    await sync.syncOutbox()

    expect(mocks.keepWordsAside).toHaveBeenCalledWith(
      expect.objectContaining({ moment: { intensity: 2, descriptor: 'steady' } }),
    )
  })

  it('Given a 409 on a mood replay and the words cannot be stored, should keep the item queued and stop the drain', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    store.outboxStore.enqueue(profileItem('b'))
    mocks.post.mockRejectedValue(todayExistsError())
    mocks.keepWordsAside.mockResolvedValueOnce(false)

    await sync.syncOutbox()

    expect(store.outboxStore.all().map((item) => item.id)).toEqual(['a', 'b'])
    expect(mocks.patch).not.toHaveBeenCalled()
  })

  it('Given a 409 on a mood replay with no words and another moment on that day, should let it go with nothing to keep', async () => {
    const { store, sync } = await load()
    const wordless = moodItem('a')
    store.outboxStore.enqueue({ ...wordless, payload: { ...wordless.payload, reflection: '  ' } })
    mocks.post.mockRejectedValue(todayExistsError())
    mocks.get.mockResolvedValueOnce({ ...serverMoodEntry('real-a'), moodSlot: 0, reflection: '' })

    await sync.syncOutbox()

    expect(mocks.get).toHaveBeenCalledWith('/mood-entries/today', {
      params: { from: '2026-06-02T00:00:00.000Z', to: '2026-06-03T00:00:00.000Z' },
    })
    expect(mocks.keepWordsAside).not.toHaveBeenCalled()
    expect(mocks.writeTodayEntryCache).not.toHaveBeenCalled()
    expect(mocks.recordMomentToHealth).not.toHaveBeenCalled()
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given a 409 on a mood replay with no words and that day out of reach, should keep the item queued to settle it later', async () => {
    const { store, sync } = await load()
    const wordless = moodItem('a')
    store.outboxStore.enqueue({ ...wordless, payload: { ...wordless.payload, reflection: '' } })
    mocks.post.mockRejectedValue(todayExistsError())
    mocks.get.mockRejectedValueOnce(networkError())

    await sync.syncOutbox()

    expect(store.outboxStore.all().map((item) => item.id)).toEqual(['a'])
  })

  it("Given a 409 whose day holds this very save, should settle the pending row with that day's entry and keep nothing aside", async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    mocks.post.mockRejectedValue(todayExistsError())
    const landed = { ...serverMoodEntry('real-a'), moodSlot: 2, reflection: ' note\n' }
    mocks.get.mockResolvedValueOnce(landed)

    await sync.syncOutbox()

    expect(mocks.get).toHaveBeenCalledWith('/mood-entries/today', {
      params: { from: '2026-06-02T00:00:00.000Z', to: '2026-06-03T00:00:00.000Z' },
    })
    expect(mocks.keepWordsAside).not.toHaveBeenCalled()
    expect(mocks.writeTodayEntryCache).toHaveBeenCalledWith('2026-06-02T00:00:00.000Z', landed)
    expect(mocks.signalInsightReconcile).toHaveBeenCalledWith('real-a')
    expect(mocks.recordMomentToHealth).toHaveBeenCalledWith(landed)
    expect(store.outboxStore.all()).toEqual([])
  })

  it("Given a 409 whose day merely contains a one-word note, should keep the note aside on that day's page", async () => {
    const { store, sync } = await load()
    const oneWord = moodItem('a')
    store.outboxStore.enqueue({ ...oneWord, payload: { ...oneWord.payload, reflection: 'bien' } })
    mocks.post.mockRejectedValue(todayExistsError())
    mocks.get.mockResolvedValueOnce({ ...serverMoodEntry('real-a'), moodSlot: 2, reflection: 'Estoy bien hoy.' })

    await sync.syncOutbox()

    expect(mocks.keepWordsAside).toHaveBeenCalledWith(expect.objectContaining({ id: 'a', note: 'bien' }))
    expect(mocks.writeTodayEntryCache).not.toHaveBeenCalled()
    expect(store.outboxStore.all()).toEqual([])
  })

  it("Given a 409 whose day holds another moment, should take the pending row out of the Journey list once its words are kept", async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    mocks.getQueryData.mockReturnValueOnce(undefined)
    mocks.journeyRead.mockReturnValueOnce([{ ...serverMoodEntry('pending:a'), id: 'pending:a' }, serverMoodEntry('older')])
    mocks.post.mockRejectedValue(todayExistsError())
    mocks.get.mockResolvedValueOnce({ ...serverMoodEntry('real-a'), moodSlot: 0, descriptor: 'calm' })

    await sync.syncOutbox()

    expect(mocks.keepWordsAside).toHaveBeenCalledWith(expect.objectContaining({ id: 'a', note: 'note' }))
    expect(mocks.journeyWrite).toHaveBeenCalledWith([expect.objectContaining({ id: 'older' })])
    expect(mocks.writeTodayEntryCache).not.toHaveBeenCalled()
    const listWrite = mocks.setQueryData.mock.calls.findIndex(([key]) => key[0] === 'mood-entries' && key[1] === 'u1')
    const refetch = mocks.invalidateQueries.mock.calls.findIndex(([key]) => key.length === 1 && key[0] === 'mood-entries')
    expect(mocks.setQueryData.mock.invocationCallOrder[listWrite]).toBeLessThan(
      mocks.invalidateQueries.mock.invocationCallOrder[refetch] ?? 0,
    )
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given sign-out lands while a 409 is being set aside, should keep the words but leave the next session\'s Journey list alone', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    mocks.journeyRead.mockReturnValueOnce([{ ...serverMoodEntry('pending:a'), id: 'pending:a' }])
    mocks.post.mockRejectedValue(todayExistsError())
    mocks.get.mockResolvedValueOnce({ ...serverMoodEntry('real-a'), moodSlot: 0, descriptor: 'calm' })
    mocks.keepWordsAside.mockImplementationOnce(async () => {
      mocks.getAuthState.mockReturnValue({ user: { id: 'u2' } })
      return true
    })

    await sync.syncOutbox()

    expect(mocks.keepWordsAside).toHaveBeenCalledWith(expect.objectContaining({ userId: 'u1' }))
    expect(mocks.journeyWrite).not.toHaveBeenCalled()
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given a 409 whose day holds the same words under another mood, should keep the words aside rather than settle as saved', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    mocks.post.mockRejectedValue(todayExistsError())
    mocks.get.mockResolvedValueOnce({ ...serverMoodEntry('real-a'), moodSlot: 0, descriptor: 'calm' })

    await sync.syncOutbox()

    expect(mocks.keepWordsAside).toHaveBeenCalledWith(expect.objectContaining({ id: 'a', note: 'note' }))
    expect(mocks.writeTodayEntryCache).not.toHaveBeenCalled()
  })

  it("Given a 409 and that day's entry out of reach, should keep the item queued, keep nothing aside and stop the drain", async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    store.outboxStore.enqueue(profileItem('b'))
    mocks.post.mockRejectedValue(todayExistsError())
    mocks.get.mockRejectedValueOnce(networkError())

    await sync.syncOutbox()

    expect(mocks.keepWordsAside).not.toHaveBeenCalled()
    expect(store.outboxStore.all().map((item) => item.id)).toEqual(['a', 'b'])
    expect(mocks.patch).not.toHaveBeenCalled()
  })

  it("Given a 409 and the day lookup refused for good, should keep the words aside rather than lose them", async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    mocks.post.mockRejectedValue(todayExistsError())
    mocks.get.mockRejectedValueOnce(validationError())

    await sync.syncOutbox()

    expect(mocks.keepWordsAside).toHaveBeenCalledWith(expect.objectContaining({ id: 'a', note: 'note' }))
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given a dream saved offline, when drained, should post it to /dreams with its own day and swap the pending dream for the real one', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(dreamItem('d'))
    mocks.post.mockResolvedValue(serverDream('real-d'))

    await sync.syncOutbox()

    expect(mocks.post).toHaveBeenCalledWith('/dreams', dreamItem('d').payload, {
      params: dreamItem('d').params,
    })
    expect(mocks.forgetPendingDream).toHaveBeenCalledWith('pending:d')
    expect(mocks.keepDream).toHaveBeenCalledWith(expect.objectContaining({ id: 'real-d' }))
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given a dream replay, should signal no insight, no weekly and no mood-entry cache', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(dreamItem('d'))
    mocks.post.mockResolvedValue(serverDream('real-d'))

    await sync.syncOutbox()

    expect(mocks.signalInsightReconcile).not.toHaveBeenCalled()
    expect(mocks.signalWeeklyReflectionMayBeDue).not.toHaveBeenCalled()
    expect(mocks.writeTodayEntryCache).not.toHaveBeenCalled()
    expect(mocks.invalidateQueries).not.toHaveBeenCalledWith(['mood-entries'])
  })

  it('Given the network drops during a dream replay, should keep the dream queued', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(dreamItem('d'))
    mocks.post.mockRejectedValue(networkError())

    await sync.syncOutbox()

    expect(store.outboxStore.all().map((item) => item.id)).toEqual(['d'])
    expect(mocks.forgetPendingDream).not.toHaveBeenCalled()
  })

  it('Given the day already holds a dream on the server, should drop the pending one and refetch dreams', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(dreamItem('d'))
    mocks.post.mockRejectedValue(dreamExistsError())
    mocks.get.mockResolvedValueOnce([serverDream('existing')])

    await sync.syncOutbox()

    expect(mocks.forgetPendingDream).toHaveBeenCalledWith('pending:d')
    expect(mocks.invalidateQueries).toHaveBeenCalledWith(['dreams'])
    expect(store.outboxStore.all()).toEqual([])
  })

  it('preserves differing queued dream words durably before removing the outbox row, and never touches the kept words of the day', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(dreamItem('d'))
    mocks.post.mockRejectedValue(dreamExistsError())
    mocks.get.mockResolvedValueOnce([{ ...serverDream('existing'), text: 'another dream' }])
    let finish!: (saved: boolean) => void
    mocks.keepDreamWordsAside.mockReturnValueOnce(new Promise<boolean>((resolve) => { finish = resolve }))
    const draining = sync.syncOutbox()
    await vi.waitFor(() => expect(mocks.keepDreamWordsAside).toHaveBeenCalledWith(expect.objectContaining({
      id: 'd', userId: 'u1', note: dreamItem('d').payload.text, dayKey: expect.any(String),
    })))
    expect(store.outboxStore.all()).toHaveLength(1)
    finish(true)
    await draining
    expect(store.outboxStore.all()).toEqual([])
    expect(mocks.keepDream).toHaveBeenCalledWith(expect.objectContaining({ id: 'existing' }))
    expect(mocks.keepWordsAside).not.toHaveBeenCalled()
  })

  it('preserves a dream edit made during durable conflict storage before dequeuing it', async () => {
    const { store, sync } = await load()
    const item = dreamItem('d')
    store.outboxStore.enqueue(item)
    mocks.post.mockRejectedValue(dreamExistsError())
    mocks.get.mockResolvedValueOnce([{ ...serverDream('existing'), text: 'another dream' }])
    let finish!: (saved: boolean) => void
    mocks.keepDreamWordsAside.mockReturnValueOnce(new Promise<boolean>((resolve) => { finish = resolve }))
    const draining = sync.syncOutbox()
    await vi.waitFor(() => expect(mocks.keepDreamWordsAside).toHaveBeenCalledTimes(1))
    store.outboxStore.updateById('d', { payload: { ...item.payload, text: 'more unsent words' } })
    finish(true)
    await draining
    expect(mocks.keepDreamWordsAside).toHaveBeenLastCalledWith(expect.objectContaining({ note: 'more unsent words' }))
    expect(store.outboxStore.all()).toEqual([])
  })

  it('retains a conflicting dream in the outbox if durable word storage fails', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(dreamItem('d'))
    mocks.post.mockRejectedValue(dreamExistsError())
    mocks.get.mockResolvedValueOnce([{ ...serverDream('existing'), text: 'another dream' }])
    mocks.keepDreamWordsAside.mockResolvedValueOnce(false)
    await sync.syncOutbox()
    expect(store.outboxStore.all()).toHaveLength(1)
    expect(mocks.forgetPendingDream).not.toHaveBeenCalled()
  })

  it('retains a conflicting dream when its server lookup cannot be reached', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(dreamItem('d'))
    mocks.post.mockRejectedValue(dreamExistsError())
    mocks.get.mockRejectedValueOnce(networkError())
    await sync.syncOutbox()
    expect(store.outboxStore.all()).toHaveLength(1)
    expect(mocks.keepDreamWordsAside).not.toHaveBeenCalled()
  })

  it('Given sign-out lands while a dream replay is in flight, should seed nothing into the next session', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(dreamItem('d'))
    let resolvePost: (value: Models.DreamEntry) => void = () => {}
    mocks.post.mockImplementation(
      () =>
        new Promise<Models.DreamEntry>((resolve) => {
          resolvePost = resolve
        }),
    )

    const drainPromise = sync.syncOutbox()
    mocks.getAuthState.mockReturnValue({ user: null })
    resolvePost(serverDream('real-d'))
    await drainPromise

    expect(mocks.keepDream).not.toHaveBeenCalled()
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given an in-flight drain, when syncOutbox is called again, should not start a concurrent drain', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    store.outboxStore.enqueue(profileItem('b'))

    let resolveFirst: (value: Models.MoodEntry) => void = () => {}
    mocks.post.mockImplementation(
      () =>
        new Promise<Models.MoodEntry>((resolve) => {
          resolveFirst = resolve
        }),
    )
    mocks.patch.mockResolvedValue(serverUser())

    const firstDrain = sync.syncOutbox()
    await sync.syncOutbox()
    expect(mocks.post).toHaveBeenCalledTimes(1)

    resolveFirst(serverMoodEntry('real-a'))
    await firstDrain

    expect(mocks.post).toHaveBeenCalledTimes(1)
    expect(mocks.patch).toHaveBeenCalledTimes(1)
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given a queued questions response, when drained, should post it once and hold the returned state', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(questionsItem('q'))
    mocks.post.mockResolvedValue(serverQuestionsState())

    await sync.syncOutbox()

    expect(mocks.post).toHaveBeenCalledOnce()
    expect(mocks.post).toHaveBeenCalledWith('/questions/responses', questionsItem('q').payload)
    expect(mocks.setQueryData).toHaveBeenCalledWith(
      ['questions', 'state', 'u1'],
      serverQuestionsState(),
    )
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given the network is unreachable, when a questions response is drained, should keep it queued and say nothing', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(questionsItem('q'))
    mocks.post.mockRejectedValue(networkError())

    await sync.syncOutbox()

    expect(store.outboxStore.all()).toHaveLength(1)
    expect(mocks.setQueryData).not.toHaveBeenCalled()
  })

  it('Given the server rejects a questions response outright, when drained, should drop it and carry on in silence', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(questionsItem('q'))
    mocks.post.mockRejectedValue(validationError())

    await sync.syncOutbox()

    expect(store.outboxStore.all()).toEqual([])
    expect(mocks.setQueryData).not.toHaveBeenCalled()
  })

  it('Given the server refuses a questions response for want of consent, when drained, should drop it and let the item queued behind it sync', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(questionsItem('q'))
    store.outboxStore.enqueue(moodItem('a'))
    mocks.post.mockImplementation(async (path: string) => {
      if (path === '/questions/responses') throw consentMissingError()
      return serverMoodEntry('real-a')
    })

    await sync.syncOutbox()

    expect(mocks.post).toHaveBeenCalledWith('/mood-entries', expect.anything(), expect.anything())
    expect(mocks.setQueryData).toHaveBeenCalledWith(
      ['mood-entries', 'today', '2026-06-02T00:00:00.000Z'],
      expect.objectContaining({ id: 'real-a' }),
    )
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given a 403 that is not the consent refusal, when draining, should stay transient and stop the drain', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    store.outboxStore.enqueue(profileItem('b'))
    mocks.post.mockRejectedValue(forbiddenError())

    await sync.syncOutbox()

    expect(mocks.patch).not.toHaveBeenCalled()
    expect(store.outboxStore.all().map((i) => i.id)).toEqual(['a', 'b'])
  })

  it('Given sign-out lands while a questions response is in flight, when the reply resolves, should not seed the new session with it', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(questionsItem('q'))
    mocks.post.mockImplementation(async () => {
      mocks.getAuthState.mockReturnValue({ user: { id: 'u2' } })
      return serverQuestionsState()
    })

    await sync.syncOutbox()

    expect(mocks.setQueryData).not.toHaveBeenCalled()
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given an empty queue, when syncOutbox is called, should do no work', async () => {
    const { sync } = await load()

    await sync.syncOutbox()

    expect(mocks.post).not.toHaveBeenCalled()
    expect(mocks.patch).not.toHaveBeenCalled()
  })

  it('Given an item owned by a different account, when draining, should drop it without any network call', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a', 'other-user'))
    store.outboxStore.enqueue(moodItem('b'))
    mocks.post.mockResolvedValue(serverMoodEntry('real-b'))

    await sync.syncOutbox()

    expect(mocks.post).toHaveBeenCalledTimes(1)
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given no current user (guest), when draining, should not replay and should keep items queued', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))
    store.outboxStore.enqueue(profileItem('b'))
    mocks.getAuthState.mockReturnValue({ user: null })

    await sync.syncOutbox()

    expect(mocks.post).not.toHaveBeenCalled()
    expect(mocks.patch).not.toHaveBeenCalled()
    expect(store.outboxStore.all().map((i) => i.id)).toEqual(['a', 'b'])
  })

  it('Given sign-out lands while a mood-create replay is in flight, when the server response resolves, should discard it without seeding any cache and drop the item', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(moodItem('a'))

    let resolvePost: (value: Models.MoodEntry) => void = () => {}
    mocks.post.mockImplementation(
      () =>
        new Promise<Models.MoodEntry>((resolve) => {
          resolvePost = resolve
        }),
    )

    const drainPromise = sync.syncOutbox()
    mocks.getAuthState.mockReturnValue({ user: null })
    resolvePost(serverMoodEntry('real-a'))
    await drainPromise

    expect(mocks.invalidateQueries).not.toHaveBeenCalled()
    expect(mocks.setQueryData).not.toHaveBeenCalled()
    expect(mocks.writeTodayEntryCache).not.toHaveBeenCalled()
    expect(mocks.signalInsightReconcile).not.toHaveBeenCalled()
    expect(mocks.signalWeeklyReflectionMayBeDue).not.toHaveBeenCalled()
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given sign-out lands while a profile-patch replay is in flight, when the server response resolves, should discard it without re-authenticating and drop the item', async () => {
    const { store, sync } = await load()
    store.outboxStore.enqueue(profileItem('b'))

    let resolvePatch: (value: Models.User) => void = () => {}
    mocks.patch.mockImplementation(
      () =>
        new Promise<Models.User>((resolve) => {
          resolvePatch = resolve
        }),
    )

    const drainPromise = sync.syncOutbox()
    mocks.getAuthState.mockReturnValue({ user: null })
    resolvePatch(serverUser())
    await drainPromise

    expect(mocks.setAuthed).not.toHaveBeenCalled()
    expect(mocks.writeUserCache).not.toHaveBeenCalled()
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given queued items carrying raw coordinates, when replayed, should send them on the outbound grid', async () => {
    const { store, sync } = await load()
    const mood = moodItem('a')
    store.outboxStore.enqueue({
      ...mood,
      payload: { ...mood.payload, weatherLat: 41.387412, weatherLng: 2.168612 },
    })
    store.outboxStore.enqueue({
      ...profileItem('b'),
      payload: { locationLabel: 'Barcelona', locationLat: 41.387412, locationLng: 2.168612 },
    })
    mocks.post.mockResolvedValue(serverMoodEntry('real-a'))
    mocks.patch.mockResolvedValue(serverUser())

    await sync.syncOutbox()

    expect(mocks.post.mock.calls[0]?.[1]).toMatchObject({
      weatherLat: 41.4,
      weatherLng: 2.16,
    })
    expect(mocks.patch.mock.calls[0]?.[1]).toMatchObject({ locationLat: 41.4, locationLng: 2.16 })
  })
})
