import { describe, expect, it, vi, beforeEach } from 'vitest'

const mocks = vi.hoisted(() => {
  let store: string | null = null
  return {
    isAvailableAsync: vi.fn<() => Promise<boolean>>(async () => true),
    getItemAsync: vi.fn<(key: string) => Promise<string | null>>(async () => store),
    setItemAsync: vi.fn<(key: string, value: string) => Promise<void>>(async (_key, value) => {
      store = value
    }),
    deleteItemAsync: vi.fn<(key: string) => Promise<void>>(async () => {
      store = null
    }),
    resetStore: () => {
      store = null
    },
    setStoreRaw: (value: string | null) => {
      store = value
    },
  }
})

vi.mock('expo-secure-store', () => ({
  isAvailableAsync: mocks.isAvailableAsync,
  getItemAsync: mocks.getItemAsync,
  setItemAsync: mocks.setItemAsync,
  deleteItemAsync: mocks.deleteItemAsync,
}))

describe('[notify-prefs]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.resetModules()
    mocks.resetStore()
    mocks.isAvailableAsync.mockResolvedValue(true)
  })

  it('Given no persisted value, should default dailyReminderHour to 20', async () => {
    const { getNotifyPrefs } = await import('./notify-prefs')
    const prefs = await getNotifyPrefs()
    expect(prefs.dailyReminderHour).toBe(20)
  })

  it('Given a persisted valid hour, should round-trip it', async () => {
    mocks.setStoreRaw(JSON.stringify({ dailyReminderHour: 7 }))
    const { getNotifyPrefs } = await import('./notify-prefs')
    const prefs = await getNotifyPrefs()
    expect(prefs.dailyReminderHour).toBe(7)
  })

  it.each([-1, 24, 20.5, 'twenty', null])(
    'Given an invalid persisted hour (%s), should fall back to the default 20',
    async (invalidHour) => {
      mocks.setStoreRaw(JSON.stringify({ dailyReminderHour: invalidHour }))
      const { getNotifyPrefs } = await import('./notify-prefs')
      const prefs = await getNotifyPrefs()
      expect(prefs.dailyReminderHour).toBe(20)
    },
  )

  it('Given cadence fields written to disk after the last read, should preserve them across an unrelated toggle update', async () => {
    const { setNotifyPrefs, updateNotifyPrefs, DEFAULT_NOTIFY_PREFS } = await import(
      './notify-prefs'
    )

    await setNotifyPrefs({
      ...DEFAULT_NOTIFY_PREFS,
      master: true,
      lastFiredAt: '2026-07-20T10:00:00.000Z',
      firedThisWeek: 1,
      weekResetAt: '2026-07-20T00:00:00.000Z',
    })

    const next = await updateNotifyPrefs((prev) => ({ ...prev, moonPhase: true }))

    expect(next.moonPhase).toBe(true)
    expect(next.lastFiredAt).toBe('2026-07-20T10:00:00.000Z')
    expect(next.firedThisWeek).toBe(1)
    expect(next.weekResetAt).toBe('2026-07-20T00:00:00.000Z')
  })

  it('Given two updateNotifyPrefs calls fired without awaiting each other, should serialize them so the second merges against the first’s committed write', async () => {
    const { updateNotifyPrefs, getNotifyPrefs } = await import('./notify-prefs')

    const settingsWrite = updateNotifyPrefs((prev) => ({ ...prev, moonSign: true }))
    const presenterWrite = updateNotifyPrefs((prev) => ({
      ...prev,
      firedThisWeek: prev.firedThisWeek + 1,
      lastFiredAt: '2026-07-29T20:00:00.000Z',
    }))

    await Promise.all([settingsWrite, presenterWrite])

    const finalPrefs = await getNotifyPrefs()
    expect(finalPrefs.moonSign).toBe(true)
    expect(finalPrefs.firedThisWeek).toBe(1)
    expect(finalPrefs.lastFiredAt).toBe('2026-07-29T20:00:00.000Z')
  })

  it('Given a first write still in flight, should not begin the second write until the first settles', async () => {
    const { updateNotifyPrefs } = await import('./notify-prefs')
    let resolveFirstWrite!: () => void
    const firstWriteGate = new Promise<void>((resolve) => {
      resolveFirstWrite = resolve
    })
    mocks.setItemAsync.mockImplementationOnce(async (_key, value) => {
      await firstWriteGate
      mocks.setStoreRaw(value)
    })

    let secondReadStarted = false
    const first = updateNotifyPrefs((prev) => ({ ...prev, master: true }))
    const second = updateNotifyPrefs((prev) => {
      secondReadStarted = true
      return { ...prev, moonSign: true }
    })

    for (let flush = 0; flush < 30; flush += 1) {
      await Promise.resolve()
    }
    expect(secondReadStarted).toBe(false)

    resolveFirstWrite()
    await first
    await second

    expect(secondReadStarted).toBe(true)
  })
})

describe('[clearNotifyPrefs]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.resetModules()
    mocks.resetStore()
    mocks.isAvailableAsync.mockResolvedValue(true)
  })

  it('Given one account left its reminder hour on disk, should leave the next read at the defaults', async () => {
    const { clearNotifyPrefs, getNotifyPrefs, setNotifyPrefs, DEFAULT_NOTIFY_PREFS } =
      await import('./notify-prefs')

    await setNotifyPrefs({
      ...DEFAULT_NOTIFY_PREFS,
      master: true,
      dailyReminder: true,
      dailyReminderHour: 3,
    })
    await clearNotifyPrefs()

    expect(mocks.deleteItemAsync).toHaveBeenCalledWith('tides.notifyPrefs')
    expect(await getNotifyPrefs()).toEqual(DEFAULT_NOTIFY_PREFS)
  })

  it('Given SecureStore is unavailable, should drop the in-memory prefs too', async () => {
    mocks.isAvailableAsync.mockResolvedValue(false)
    const { clearNotifyPrefs, getNotifyPrefs, setNotifyPrefs, DEFAULT_NOTIFY_PREFS } =
      await import('./notify-prefs')

    await setNotifyPrefs({ ...DEFAULT_NOTIFY_PREFS, master: true, dailyReminderHour: 3 })
    await clearNotifyPrefs()

    expect(await getNotifyPrefs()).toEqual(DEFAULT_NOTIFY_PREFS)
  })

  it('Given a pref write already queued, should clear after it rather than let it survive the sign-out', async () => {
    const { clearNotifyPrefs, getNotifyPrefs, updateNotifyPrefs } = await import(
      './notify-prefs'
    )

    const pendingWrite = updateNotifyPrefs((prev) => ({
      ...prev,
      master: true,
      dailyReminderHour: 3,
    }))
    const clear = clearNotifyPrefs()
    await Promise.all([pendingWrite, clear])

    expect(mocks.deleteItemAsync).toHaveBeenCalledTimes(1)
    expect((await getNotifyPrefs()).dailyReminderHour).toBe(20)
  })
})

describe('[K.3] H1/H2 remain unchanged', () => {
  beforeEach(() => {
    vi.resetModules(); vi.clearAllMocks(); mocks.resetStore()
    mocks.isAvailableAsync.mockResolvedValue(true)
  })
  it.each(['{broken', 'null'])('returns all-false defaults for corrupt storage %s without migrating it', async (raw) => {
    mocks.setStoreRaw(raw)
    const { getNotifyPrefs, DEFAULT_NOTIFY_PREFS } = await import('./notify-prefs')
    expect(await getNotifyPrefs()).toEqual(DEFAULT_NOTIFY_PREFS)
    expect(mocks.setItemAsync).not.toHaveBeenCalled()
  })
  it('returns all-false defaults after a SecureStore read failure', async () => {
    mocks.getItemAsync.mockRejectedValueOnce(new Error('locked'))
    const { getNotifyPrefs, DEFAULT_NOTIFY_PREFS } = await import('./notify-prefs')
    expect(await getNotifyPrefs()).toEqual(DEFAULT_NOTIFY_PREFS)
    expect(mocks.setItemAsync).not.toHaveBeenCalled()
  })
  it('keeps an exercised false choice without writing or migrating on read', async () => {
    const { getNotifyPrefs, DEFAULT_NOTIFY_PREFS } = await import('./notify-prefs')
    mocks.setStoreRaw(JSON.stringify({ ...DEFAULT_NOTIFY_PREFS, master: true, moonSign: false }))
    expect(await getNotifyPrefs()).toMatchObject({ master: true, moonSign: false, moonPhase: false, newInsight: false, dailyReminder: false })
    expect(mocks.setItemAsync).not.toHaveBeenCalled()
  })
})
