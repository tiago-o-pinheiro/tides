import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_NOTIFY_PREFS, type NotifyPrefs } from './notify-prefs.types'

type FakeNotificationResponse = {
  notification: {
    request: {
      identifier: string
      content: { data: { trigger: string } }
    }
  }
}

const mocks = vi.hoisted(() => ({
  addNotificationReceivedListener: vi.fn(),
  getLastNotificationResponseAsync: vi.fn<
    () => Promise<FakeNotificationResponse | null>
  >(async () => null),
  setNotificationHandler: vi.fn(),
  getNotifyPrefs: vi.fn<() => Promise<NotifyPrefs>>(),
  updateNotifyPrefs:
    vi.fn<(updater: (prev: NotifyPrefs) => NotifyPrefs) => Promise<NotifyPrefs>>(),
  hasNotificationPermission: vi.fn(async () => true),
  scheduleAllNotifications: vi.fn(async () => {}),
  cancelAllScheduledNotifications: vi.fn(async () => {}),
}))

vi.mock('./notify-scheduler', () => ({
  DEFAULT_CHANNEL_ID: 'default',
  cancelAllScheduledNotifications: mocks.cancelAllScheduledNotifications,
  cancelTodayDailyReminder: vi.fn(async () => {}),
  hasNotificationPermission: mocks.hasNotificationPermission,
  loadNotifications: vi.fn(async () => ({
    addNotificationReceivedListener: mocks.addNotificationReceivedListener,
    getLastNotificationResponseAsync: mocks.getLastNotificationResponseAsync,
    setNotificationHandler: mocks.setNotificationHandler,
  })),
  requestPermissionIfNeeded: vi.fn(async () => 'granted'),
  scheduleAllNotifications: mocks.scheduleAllNotifications,
}))

vi.mock('./notify-prefs', () => ({
  getNotifyPrefs: mocks.getNotifyPrefs,
  updateNotifyPrefs: mocks.updateNotifyPrefs,
}))

describe('[notify-presenter]', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    mocks.getLastNotificationResponseAsync.mockResolvedValue(null)
    mocks.hasNotificationPermission.mockResolvedValue(true)
    mocks.updateNotifyPrefs.mockImplementation(async (updater) => {
      const prev = await mocks.getNotifyPrefs()
      return updater(prev)
    })
  })

  const flushMicrotasks = async (turns = 10) => {
    for (let i = 0; i < turns; i += 1) {
      await Promise.resolve()
    }
  }

  const fireReceivedListener = async (trigger: string) => {
    const { subscribeMoonNotificationFired } = await import('./notify-presenter')
    const t = ((key: string) => key) as unknown as Parameters<
      typeof subscribeMoonNotificationFired
    >[0]
    await subscribeMoonNotificationFired(t)
    const call = mocks.addNotificationReceivedListener.mock.calls[0]
    if (!call) throw new Error('listener was never registered')
    const listener = call[0] as (notification: unknown) => void
    listener({ request: { content: { data: { trigger } } } })
    await vi.waitFor(() => expect(mocks.updateNotifyPrefs).toHaveBeenCalled())
    const updateCall = mocks.updateNotifyPrefs.mock.results[0]
    if (updateCall?.type === 'return') {
      await updateCall.value
    }
    await flushMicrotasks()
  }

  it('Given master:false in fresh disk prefs, when a moon notification fires, should record the fire and cancel rather than re-arm', async () => {
    mocks.getNotifyPrefs.mockResolvedValue({
      ...DEFAULT_NOTIFY_PREFS,
      master: false,
      moonPhase: true,
    })
    await fireReceivedListener('moonPhase')
    expect(mocks.updateNotifyPrefs).toHaveBeenCalledTimes(1)
    expect(mocks.cancelAllScheduledNotifications).toHaveBeenCalledTimes(1)
    expect(mocks.scheduleAllNotifications).not.toHaveBeenCalled()
  })

  it('Given master:true in fresh disk prefs, when a moon notification fires, should re-arm the schedule as before', async () => {
    mocks.getNotifyPrefs.mockResolvedValue({
      ...DEFAULT_NOTIFY_PREFS,
      master: true,
      moonPhase: true,
      dailyReminder: true,
    })
    await fireReceivedListener('dailyReminder')
    expect(mocks.scheduleAllNotifications).toHaveBeenCalledTimes(1)
    expect(mocks.cancelAllScheduledNotifications).not.toHaveBeenCalled()
  })

  it('Given master:false AND no OS notification permission, when a moon notification fires, should still cancel rather than skip (the master check must run before the permission check)', async () => {
    mocks.hasNotificationPermission.mockResolvedValue(false)
    mocks.getNotifyPrefs.mockResolvedValue({
      ...DEFAULT_NOTIFY_PREFS,
      master: false,
      moonPhase: true,
    })
    await fireReceivedListener('moonPhase')
    expect(mocks.cancelAllScheduledNotifications).toHaveBeenCalledTimes(1)
    expect(mocks.scheduleAllNotifications).not.toHaveBeenCalled()
  })

  it('Given master:true but no OS notification permission, when a moon notification fires, should skip the ephemeris pass', async () => {
    mocks.hasNotificationPermission.mockResolvedValue(false)
    mocks.getNotifyPrefs.mockResolvedValue({
      ...DEFAULT_NOTIFY_PREFS,
      master: true,
      moonPhase: true,
      dailyReminder: true,
    })
    await fireReceivedListener('dailyReminder')
    expect(mocks.scheduleAllNotifications).not.toHaveBeenCalled()
    expect(mocks.cancelAllScheduledNotifications).not.toHaveBeenCalled()
  })

  it('Given a sticky last-notification-response, when subscribed twice (e.g. across a remount), should only handle it once', async () => {
    mocks.getNotifyPrefs.mockResolvedValue({
      ...DEFAULT_NOTIFY_PREFS,
      master: true,
      moonPhase: true,
    })
    mocks.getLastNotificationResponseAsync.mockResolvedValue({
      notification: {
        request: {
          identifier: 'tides-moon-phase-2026-08-01T08:01:00.000Z',
          content: { data: { trigger: 'moonPhase' } },
        },
      },
    })
    const { subscribeMoonNotificationFired } = await import('./notify-presenter')
    const t = ((key: string) => key) as unknown as Parameters<
      typeof subscribeMoonNotificationFired
    >[0]

    await subscribeMoonNotificationFired(t)
    await vi.waitFor(() => expect(mocks.updateNotifyPrefs).toHaveBeenCalledTimes(1))

    await subscribeMoonNotificationFired(t)

    expect(mocks.updateNotifyPrefs).toHaveBeenCalledTimes(1)
  })

  it('Given a notification is received while foregrounded and the same identifier is later reported as the tapped response (e.g. after a remount), should handle it only once (dedupe by notification id across both paths, FIX7 item 3)', async () => {
    mocks.getNotifyPrefs.mockResolvedValue({
      ...DEFAULT_NOTIFY_PREFS,
      master: true,
      moonPhase: true,
    })
    const { subscribeMoonNotificationFired } = await import('./notify-presenter')
    const t = ((key: string) => key) as unknown as Parameters<
      typeof subscribeMoonNotificationFired
    >[0]
    const identifier = 'tides-moon-phase-2026-08-01T08:01:00.000Z'

    await subscribeMoonNotificationFired(t)
    const call = mocks.addNotificationReceivedListener.mock.calls[0]
    if (!call) throw new Error('listener was never registered')
    const listener = call[0] as (notification: unknown) => void
    listener({ request: { identifier, content: { data: { trigger: 'moonPhase' } } } })
    await vi.waitFor(() => expect(mocks.updateNotifyPrefs).toHaveBeenCalledTimes(1))

    mocks.getLastNotificationResponseAsync.mockResolvedValue({
      notification: { request: { identifier, content: { data: { trigger: 'moonPhase' } } } },
    })
    await subscribeMoonNotificationFired(t)

    expect(mocks.updateNotifyPrefs).toHaveBeenCalledTimes(1)
  })
})
