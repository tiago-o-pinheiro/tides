import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useSettingsReminderHour } from './use-settings-reminder-hour'
import type { NotifyPrefs } from '../../../notifications/notify-prefs.types'
import { DEFAULT_NOTIFY_PREFS } from '../../../notifications/notify-prefs.types'

const mocks = vi.hoisted(() => ({
  getNotifyPrefs: vi.fn<() => Promise<NotifyPrefs>>(),
  hasNotificationPermission: vi.fn(async () => true),
  scheduleAllNotifications: vi.fn(async () => {}),
  cancelAllScheduledNotifications: vi.fn(async () => {}),
}))

vi.mock('../../../notifications', () => ({
  getNotifyPrefs: mocks.getNotifyPrefs,
  hasNotificationPermission: mocks.hasNotificationPermission,
  scheduleAllNotifications: mocks.scheduleAllNotifications,
  cancelAllScheduledNotifications: mocks.cancelAllScheduledNotifications,
}))

vi.mock('../../../language', () => ({}))

const t = ((key: string) => key) as Parameters<typeof useSettingsReminderHour>[0]['t']

type Api = ReturnType<typeof useSettingsReminderHour>

const renderHook = () => {
  const captured: { current: Api | null } = { current: null }
  const Probe = () => {
    captured.current = useSettingsReminderHour({
      notifications: {
        prefs: DEFAULT_NOTIFY_PREFS,
        loaded: true,
        permissionGranted: true,
        permission: 'granted',
        requestPermission: vi.fn(async () => {}),
        update: vi.fn(async () => {}),
      },
      t,
    })
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured
}

describe('[useSettingsReminderHour]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
    mocks.hasNotificationPermission.mockResolvedValue(true)
  })

  it('Given fresh disk prefs with master:false, when the debounced hour change fires, should cancel rather than re-arm', async () => {
    mocks.getNotifyPrefs.mockResolvedValue({
      ...DEFAULT_NOTIFY_PREFS,
      master: false,
      dailyReminder: true,
    })
    const captured = renderHook()
    act(() => {
      captured.current?.handleHourChange(9)
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(800)
    })
    expect(mocks.cancelAllScheduledNotifications).toHaveBeenCalledTimes(1)
    expect(mocks.scheduleAllNotifications).not.toHaveBeenCalled()
  })

  it('Given fresh disk prefs with master:true, when the debounced hour change fires, should re-arm as before', async () => {
    mocks.getNotifyPrefs.mockResolvedValue({
      ...DEFAULT_NOTIFY_PREFS,
      master: true,
      dailyReminder: true,
      dailyReminderHour: 9,
    })
    const captured = renderHook()
    act(() => {
      captured.current?.handleHourChange(9)
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(800)
    })
    expect(mocks.scheduleAllNotifications).toHaveBeenCalledTimes(1)
    expect(mocks.cancelAllScheduledNotifications).not.toHaveBeenCalled()
  })

  it('Given master:false AND no OS notification permission, when the debounced hour change fires, should still cancel rather than skip (the master check must run before the permission check)', async () => {
    mocks.hasNotificationPermission.mockResolvedValue(false)
    mocks.getNotifyPrefs.mockResolvedValue({
      ...DEFAULT_NOTIFY_PREFS,
      master: false,
      dailyReminder: true,
    })
    const captured = renderHook()
    act(() => {
      captured.current?.handleHourChange(9)
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(800)
    })
    expect(mocks.cancelAllScheduledNotifications).toHaveBeenCalledTimes(1)
    expect(mocks.scheduleAllNotifications).not.toHaveBeenCalled()
  })

  it('Given master:true but no OS notification permission, when the debounced hour change fires, should skip the ephemeris pass', async () => {
    mocks.hasNotificationPermission.mockResolvedValue(false)
    mocks.getNotifyPrefs.mockResolvedValue({
      ...DEFAULT_NOTIFY_PREFS,
      master: true,
      dailyReminder: true,
      dailyReminderHour: 9,
    })
    const captured = renderHook()
    act(() => {
      captured.current?.handleHourChange(9)
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(800)
    })
    expect(mocks.scheduleAllNotifications).not.toHaveBeenCalled()
    expect(mocks.cancelAllScheduledNotifications).not.toHaveBeenCalled()
  })
})
