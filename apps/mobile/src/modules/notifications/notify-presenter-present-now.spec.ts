import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  isAvailableAsync: vi.fn<() => Promise<boolean>>(async () => true),
  getItemAsync: vi.fn<(key: string) => Promise<string | null>>(async () => null),
  setItemAsync: vi.fn<(key: string, value: string) => Promise<void>>(async () => {}),
  deleteItemAsync: vi.fn<(key: string) => Promise<void>>(async () => {}),
  scheduleNotificationAsync: vi.fn(async () => 'id'),
  hasNotificationPermission: vi.fn<() => Promise<boolean>>(async () => true),
  cancelTodayDailyReminder: vi.fn(async () => {}),
  listPendingMoonPhaseTimes: vi.fn<() => Promise<Date[]>>(async () => []),
}))

vi.mock('expo-secure-store', () => ({
  isAvailableAsync: mocks.isAvailableAsync,
  getItemAsync: mocks.getItemAsync,
  setItemAsync: mocks.setItemAsync,
  deleteItemAsync: mocks.deleteItemAsync,
}))

vi.mock('./notify-scheduler', () => ({
  DEFAULT_CHANNEL_ID: 'default',
  loadNotifications: vi.fn(async () => ({
    scheduleNotificationAsync: mocks.scheduleNotificationAsync,
  })),
  hasNotificationPermission: mocks.hasNotificationPermission,
  cancelTodayDailyReminder: mocks.cancelTodayDailyReminder,
  listPendingMoonPhaseTimes: mocks.listPendingMoonPhaseTimes,
  requestPermissionIfNeeded: vi.fn(async () => 'granted'),
}))

describe('[presentNotificationNow]', () => {
  let store: string | null = null

  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    store = null
    mocks.isAvailableAsync.mockResolvedValue(true)
    mocks.getItemAsync.mockImplementation(async () => store)
    mocks.setItemAsync.mockImplementation(async (_key, value) => {
      store = value
    })
    mocks.hasNotificationPermission.mockResolvedValue(true)
    mocks.listPendingMoonPhaseTimes.mockResolvedValue([])
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-05-19T12:00:00.000Z'))
  })

  it('Given no OS notification permission, should not present and should not consume the weekly cap', async () => {
    mocks.hasNotificationPermission.mockResolvedValue(false)
    const { presentNotificationNow } = await import('./notify-presenter')
    const { getNotifyPrefs } = await import('./notify-prefs')

    const result = await presentNotificationNow('newInsight', 'title', 'body')

    expect(result).toBe(false)
    expect(mocks.scheduleNotificationAsync).not.toHaveBeenCalled()
    expect((await getNotifyPrefs()).firedThisWeek).toBe(0)
  })

  it('Given OS permission is granted and the cap allows it, should present and record the fire', async () => {
    const { presentNotificationNow } = await import('./notify-presenter')
    const { setNotifyPrefs } = await import('./notify-prefs')
    const { DEFAULT_NOTIFY_PREFS } = await import('./notify-prefs.types')
    await setNotifyPrefs({ ...DEFAULT_NOTIFY_PREFS, master: true, newInsight: true })

    const result = await presentNotificationNow('newInsight', 'title', 'body')

    expect(result).toBe(true)
    expect(mocks.scheduleNotificationAsync).toHaveBeenCalledTimes(1)
  })

  it('Given the OS presentation throws, should release the day\'s cap so a later event the same day can still fire', async () => {
    const { presentNotificationNow } = await import('./notify-presenter')
    const { setNotifyPrefs, getNotifyPrefs } = await import('./notify-prefs')
    const { DEFAULT_NOTIFY_PREFS } = await import('./notify-prefs.types')
    await setNotifyPrefs({
      ...DEFAULT_NOTIFY_PREFS,
      master: true,
      newInsight: true,
      moonPhase: true,
    })
    mocks.scheduleNotificationAsync.mockRejectedValueOnce(new Error('native bridge unavailable'))

    const failed = await presentNotificationNow('newInsight', 'title', 'body')

    expect(failed).toBe(false)
    const afterFailure = await getNotifyPrefs()
    expect(afterFailure.lastFiredAt).toBeNull()
    expect(afterFailure.firedThisWeek).toBe(0)
    expect(afterFailure.weekResetAt).toBeNull()

    await expect(presentNotificationNow('moonPhase', 'title', 'body')).resolves.toBe(true)
  })

  it('Given the OS presentation throws for a dailyReminder, should release its own stamp too', async () => {
    const { presentNotificationNow } = await import('./notify-presenter')
    const { setNotifyPrefs, getNotifyPrefs } = await import('./notify-prefs')
    const { DEFAULT_NOTIFY_PREFS } = await import('./notify-prefs.types')
    await setNotifyPrefs({
      ...DEFAULT_NOTIFY_PREFS,
      master: true,
      dailyReminder: true,
    })
    mocks.scheduleNotificationAsync.mockRejectedValueOnce(new Error('native bridge unavailable'))

    const failed = await presentNotificationNow('dailyReminder', 'title', 'body')

    expect(failed).toBe(false)
    const afterFailure = await getNotifyPrefs()
    expect(afterFailure.dailyReminderFiredAt).toBeNull()
    expect(afterFailure.lastFiredAt).toBeNull()
  })

  it('Given a successful presentation, should still record the fire (the release path must not swallow the record)', async () => {
    const { presentNotificationNow } = await import('./notify-presenter')
    const { setNotifyPrefs, getNotifyPrefs } = await import('./notify-prefs')
    const { DEFAULT_NOTIFY_PREFS } = await import('./notify-prefs.types')
    await setNotifyPrefs({ ...DEFAULT_NOTIFY_PREFS, master: true, newInsight: true })

    await presentNotificationNow('newInsight', 'title', 'body')

    const after = await getNotifyPrefs()
    expect(after.lastFiredAt).toBe(new Date('2026-05-19T12:00:00.000Z').toISOString())
    expect(after.firedThisWeek).toBe(1)
  })

  it('Given two concurrent calls racing the last weekly-cap slot, should only let one through (check-and-consume is atomic, FIX7 item 4)', async () => {
    const { presentNotificationNow } = await import('./notify-presenter')
    const { setNotifyPrefs } = await import('./notify-prefs')
    const { DEFAULT_NOTIFY_PREFS } = await import('./notify-prefs.types')
    await setNotifyPrefs({
      ...DEFAULT_NOTIFY_PREFS,
      master: true,
      newInsight: true,
      firedThisWeek: 1,
      weekResetAt: new Date(Date.UTC(2026, 4, 18, 0, 0, 0, 0)).toISOString(),
      lastFiredAt: null,
    })

    const [first, second] = await Promise.all([
      presentNotificationNow('newInsight', 'a', 'a'),
      presentNotificationNow('newInsight', 'b', 'b'),
    ])

    expect([first, second].filter(Boolean)).toHaveLength(1)
    expect(mocks.scheduleNotificationAsync).toHaveBeenCalledTimes(1)
  })

  it('Given a moon-phase notice already scheduled later the same day, should not present an Echoes notice', async () => {
    mocks.listPendingMoonPhaseTimes.mockResolvedValue([new Date('2026-05-19T18:00:00.000Z')])
    const { presentNotificationNow } = await import('./notify-presenter')
    const { setNotifyPrefs, getNotifyPrefs } = await import('./notify-prefs')
    const { DEFAULT_NOTIFY_PREFS } = await import('./notify-prefs.types')
    await setNotifyPrefs({ ...DEFAULT_NOTIFY_PREFS, master: true, newInsight: true })

    expect(await presentNotificationNow('newInsight', 'title', 'body')).toBe(false)
    expect((await getNotifyPrefs()).firedThisWeek).toBe(0)
  })

  it('Given one Echoes notice this week and a phase notice scheduled for it, should not present a second', async () => {
    mocks.listPendingMoonPhaseTimes.mockResolvedValue([new Date('2026-05-21T09:00:00.000Z')])
    const { presentNotificationNow } = await import('./notify-presenter')
    const { setNotifyPrefs } = await import('./notify-prefs')
    const { DEFAULT_NOTIFY_PREFS } = await import('./notify-prefs.types')
    await setNotifyPrefs({
      ...DEFAULT_NOTIFY_PREFS,
      master: true,
      newInsight: true,
      firedThisWeek: 1,
      weekResetAt: new Date(Date.UTC(2026, 4, 18)).toISOString(),
    })

    expect(await presentNotificationNow('newInsight', 'title', 'body')).toBe(false)
  })
})
