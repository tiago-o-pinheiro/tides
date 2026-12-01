import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useMoonNotificationRefresher } from './use-moon-notification-refresher'
import { DEFAULT_NOTIFY_PREFS, type NotifyPrefs } from './notify-prefs.types'

const mocks = vi.hoisted(() => ({
  addEventListener: vi.fn(),
  getNotifyPrefs: vi.fn<() => Promise<NotifyPrefs>>(),
  scheduleAllNotifications: vi.fn(async () => {}),
  cancelAllScheduledNotifications: vi.fn(async () => {}),
  subscribeMoonNotificationFired: vi.fn(async () => () => {}),
}))

vi.mock('react-native', () => ({
  AppState: {
    addEventListener: mocks.addEventListener,
  },
}))

vi.mock('./notify-prefs', () => ({
  getNotifyPrefs: mocks.getNotifyPrefs,
}))

vi.mock('./notify-scheduler', () => ({
  cancelAllScheduledNotifications: mocks.cancelAllScheduledNotifications,
  scheduleAllNotifications: mocks.scheduleAllNotifications,
}))

vi.mock('./notify-presenter', () => ({
  subscribeMoonNotificationFired: mocks.subscribeMoonNotificationFired,
}))

const t = ((key: string) => key) as Parameters<
  typeof useMoonNotificationRefresher
>[0]['t']

const activePrefs: NotifyPrefs = {
  ...DEFAULT_NOTIFY_PREFS,
  master: true,
  moonPhase: true,
}

const renderHook = (prefs: NotifyPrefs, permissionGranted = true) => {
  act(() => {
    TestRenderer.create(
      createElement(() => {
        useMoonNotificationRefresher({
          prefs,
          permissionGranted,
          loaded: true,
          t,
          astrologyEnabled: true,
        })
        return null
      }),
    )
  })
}

const captureChangeHandler = (): ((status: string) => void) => {
  const call = mocks.addEventListener.mock.calls.find(
    ([event]) => event === 'change',
  )
  if (!call) throw new Error('AppState change listener was never registered')
  return call[1] as (status: string) => void
}

describe('[useMoonNotificationRefresher]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.addEventListener.mockImplementation(() => ({ remove: vi.fn() }))
    mocks.getNotifyPrefs.mockResolvedValue(activePrefs)
  })

  it('Given an active AppState transition to inactive, should not trigger a reschedule pass', async () => {
    renderHook(activePrefs)
    await act(async () => {
      await Promise.resolve()
    })
    const handleChange = captureChangeHandler()
    mocks.scheduleAllNotifications.mockClear()
    mocks.getNotifyPrefs.mockClear()

    await act(async () => {
      handleChange('inactive')
      await Promise.resolve()
    })

    expect(mocks.getNotifyPrefs).not.toHaveBeenCalled()
    expect(mocks.scheduleAllNotifications).not.toHaveBeenCalled()
  })

  it('Given an active AppState transition to background, should only check fresh prefs to decide whether to cancel, never run the ephemeris reschedule pass', async () => {
    renderHook(activePrefs)
    await act(async () => {
      await Promise.resolve()
    })
    const handleChange = captureChangeHandler()
    mocks.scheduleAllNotifications.mockClear()
    mocks.getNotifyPrefs.mockClear()
    mocks.cancelAllScheduledNotifications.mockClear()

    await act(async () => {
      handleChange('background')
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(mocks.getNotifyPrefs).toHaveBeenCalledTimes(1)
    expect(mocks.scheduleAllNotifications).not.toHaveBeenCalled()
    expect(mocks.cancelAllScheduledNotifications).not.toHaveBeenCalled()
  })

  it('Given fresh disk prefs report notifications now off while backgrounding, should cancel without ever attempting a reschedule', async () => {
    renderHook(activePrefs)
    await act(async () => {
      await Promise.resolve()
    })
    const handleChange = captureChangeHandler()
    mocks.scheduleAllNotifications.mockClear()
    mocks.getNotifyPrefs.mockClear()
    mocks.cancelAllScheduledNotifications.mockClear()
    mocks.getNotifyPrefs.mockResolvedValueOnce({ ...DEFAULT_NOTIFY_PREFS, master: false })

    await act(async () => {
      handleChange('background')
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(mocks.cancelAllScheduledNotifications).toHaveBeenCalledTimes(1)
    expect(mocks.scheduleAllNotifications).not.toHaveBeenCalled()
  })

  it('Given an active AppState transition to active with permission granted, should read fresh prefs and run exactly one reschedule pass', async () => {
    renderHook(activePrefs)
    await act(async () => {
      await Promise.resolve()
    })
    const handleChange = captureChangeHandler()
    mocks.scheduleAllNotifications.mockClear()
    mocks.getNotifyPrefs.mockClear()
    mocks.getNotifyPrefs.mockResolvedValueOnce(activePrefs)

    await act(async () => {
      handleChange('active')
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(mocks.getNotifyPrefs).toHaveBeenCalledTimes(1)
    expect(mocks.scheduleAllNotifications).toHaveBeenCalledTimes(1)
    expect(mocks.scheduleAllNotifications).toHaveBeenCalledWith(t, {
      moonPhase: activePrefs.moonPhase,
      moonSign: activePrefs.moonSign,
      dailyReminder: activePrefs.dailyReminder,
      dailyReminderHour: activePrefs.dailyReminderHour,
    })
  })

  it('Given master turned on with the daily reminder as the only trigger, should arm the reminder at the stored hour without waiting for an AppState change', async () => {
    renderHook({
      ...DEFAULT_NOTIFY_PREFS,
      master: true,
      dailyReminder: true,
      dailyReminderHour: 7,
    })
    await act(async () => {
      await Promise.resolve()
    })

    expect(mocks.scheduleAllNotifications).toHaveBeenCalledTimes(1)
    expect(mocks.scheduleAllNotifications).toHaveBeenCalledWith(t, {
      moonPhase: false,
      moonSign: false,
      dailyReminder: true,
      dailyReminderHour: 7,
    })
  })

describe('[useMoonNotificationRefresher] astrologyEnabled toggle forces an immediate pass (no waiting for AppState)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.addEventListener.mockImplementation(() => ({ remove: vi.fn() }))
  })

  const Probe = ({
    astrologyEnabled,
    prefs = activePrefs,
  }: {
    astrologyEnabled: boolean
    prefs?: NotifyPrefs
  }) => {
    useMoonNotificationRefresher({
      prefs,
      permissionGranted: true,
      loaded: true,
      t,
      astrologyEnabled,
    })
    return null
  }

  it('Given the astrology layer flips off mid-session with moonSign the only relevant trigger, should immediately re-run the reschedule pass (which itself cancels moonSign) rather than wait for the next AppState transition', async () => {
    const moonSignOnlyPrefs: NotifyPrefs = {
      ...DEFAULT_NOTIFY_PREFS,
      master: true,
      moonSign: true,
    }
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(Probe, { astrologyEnabled: true, prefs: moonSignOnlyPrefs }),
      )
    })
    await act(async () => {
      await Promise.resolve()
    })
    mocks.scheduleAllNotifications.mockClear()

    act(() => {
      renderer.update(
        createElement(Probe, { astrologyEnabled: false, prefs: moonSignOnlyPrefs }),
      )
    })
    await act(async () => {
      await Promise.resolve()
    })

    expect(mocks.scheduleAllNotifications).toHaveBeenCalledTimes(1)
    expect(mocks.scheduleAllNotifications).toHaveBeenCalledWith(t, {
      moonPhase: moonSignOnlyPrefs.moonPhase,
      moonSign: moonSignOnlyPrefs.moonSign,
      dailyReminder: moonSignOnlyPrefs.dailyReminder,
      dailyReminderHour: moonSignOnlyPrefs.dailyReminderHour,
    })
  })

  it('Given the astrology layer flips back on mid-session, should re-run the pass again from the same unmutated prefs (H2)', async () => {
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(createElement(Probe, { astrologyEnabled: false }))
    })
    await act(async () => {
      await Promise.resolve()
    })
    mocks.scheduleAllNotifications.mockClear()

    act(() => {
      renderer.update(createElement(Probe, { astrologyEnabled: true }))
    })
    await act(async () => {
      await Promise.resolve()
    })

    expect(mocks.scheduleAllNotifications).toHaveBeenCalledTimes(1)
    expect(mocks.scheduleAllNotifications).toHaveBeenCalledWith(t, {
      moonPhase: activePrefs.moonPhase,
      moonSign: activePrefs.moonSign,
      dailyReminder: activePrefs.dailyReminder,
      dailyReminderHour: activePrefs.dailyReminderHour,
    })
  })

  it('Given astrologyEnabled is omitted, should default to true and preserve the existing single-pass-on-mount behaviour', async () => {
    await act(async () => {
      renderHook(activePrefs)
      await Promise.resolve()
    })

    expect(mocks.scheduleAllNotifications).toHaveBeenCalledTimes(1)
  })
})

  it('Given an active AppState transition while permission is not granted, should never attempt to ask for it', async () => {
    renderHook(activePrefs, false)
    await act(async () => {
      await Promise.resolve()
    })
    const handleChange = captureChangeHandler()
    mocks.scheduleAllNotifications.mockClear()
    mocks.getNotifyPrefs.mockClear()

    await act(async () => {
      handleChange('active')
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(mocks.getNotifyPrefs).not.toHaveBeenCalled()
    expect(mocks.scheduleAllNotifications).not.toHaveBeenCalled()
  })
})
