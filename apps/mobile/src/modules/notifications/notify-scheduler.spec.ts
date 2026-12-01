import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_NOTIFY_PREFS, type NotifyPrefs } from './notify-prefs.types'
import { localDayKey } from './daily-reminder-planner'
import type { MoonPhaseTransition } from './next-moon-phase-transitions'
import type { ZodiacSignLabel } from './next-moon-sign-transitions'

type MoonSignIngress = { sign: ZodiacSignLabel; at: Date }

const mocks = vi.hoisted(() => ({
  setNotifyPrefs: vi.fn(async () => {}),
  updateNotifyPrefs: vi.fn<(updater: (current: NotifyPrefs) => NotifyPrefs) => Promise<object>>(
    async () => ({}),
  ),
  clearNotifyPrefs: vi.fn(async () => {}),
  carriesAstrology: true,
  nextMoonPhaseTransitions: vi.fn<() => Promise<MoonPhaseTransition[]>>(async () => []),
  nextMoonSignTransitions: vi.fn<() => Promise<MoonSignIngress[]>>(async () => []),
  scheduleNotificationAsync: vi.fn<(request: { identifier: string }) => Promise<string>>(
    async () => 'id',
  ),
  getAllScheduledNotificationsAsync: vi.fn<() => Promise<{ identifier: string }[]>>(
    async () => [],
  ),
  cancelScheduledNotificationAsync: vi.fn(async () => {}),
  setNotificationChannelAsync: vi.fn(async () => {}),
  getPermissionsAsync: vi.fn(async () => ({ granted: true, canAskAgain: true })),
  getNotifyPrefs: vi.fn<
    () => Promise<{ lastFiredAt: string | null; dailyReminderFiredAt: string | null }>
  >(async () => ({ lastFiredAt: null, dailyReminderFiredAt: null })),
}))

vi.mock('react-native', () => ({ Platform: { OS: 'android' } }))
vi.mock('@tides/models', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tides/models')>()
  return {
    ...actual,
    isPlatformFeatureAvailable: (feature: string, os: string) =>
      feature === 'astrology'
        ? mocks.carriesAstrology
        : actual.isPlatformFeatureAvailable(feature as never, os),
  }
})

vi.mock('expo-constants', () => ({
  default: { executionEnvironment: 'bare' },
  ExecutionEnvironment: { StoreClient: 'storeClient' },
}))

vi.mock('expo-notifications', () => ({
  setNotificationChannelAsync: mocks.setNotificationChannelAsync,
  getAllScheduledNotificationsAsync: mocks.getAllScheduledNotificationsAsync,
  cancelScheduledNotificationAsync: mocks.cancelScheduledNotificationAsync,
  scheduleNotificationAsync: mocks.scheduleNotificationAsync,
  cancelAllScheduledNotificationsAsync: vi.fn(async () => {}),
  getPermissionsAsync: mocks.getPermissionsAsync,
  requestPermissionsAsync: vi.fn(async () => ({ granted: true })),
  getLastNotificationResponseAsync: vi.fn(async () => null),
  addNotificationReceivedListener: vi.fn(),
  setNotificationHandler: vi.fn(),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { TIME_INTERVAL: 'timeInterval' },
}))

vi.mock('./notify-prefs', () => ({
  getNotifyPrefs: mocks.getNotifyPrefs,
  setNotifyPrefs: mocks.setNotifyPrefs,
  updateNotifyPrefs: mocks.updateNotifyPrefs,
  clearNotifyPrefs: mocks.clearNotifyPrefs,
}))

vi.mock('../tides/hooks/use-today-entry-cache', () => ({
  readTodayEntryCache: vi.fn(() => null),
}))

vi.mock('./next-moon-phase-transitions', () => ({
  nextMoonPhaseTransitions: mocks.nextMoonPhaseTransitions,
}))

vi.mock('./next-moon-sign-transitions', () => ({
  nextMoonSignTransitions: mocks.nextMoonSignTransitions,
}))

const t = ((key: string) => key) as Parameters<
  typeof import('./notify-scheduler').scheduleAllNotifications
>[0]

const createDeferred = <T>() => {
  let resolve!: (value: T) => void
  let reject!: (error: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe('[scheduleAllNotifications] serialise + supersede', () => {
  beforeEach(async () => {
    vi.resetModules()
    vi.clearAllMocks()
    mocks.nextMoonPhaseTransitions.mockResolvedValue([])
    mocks.nextMoonSignTransitions.mockResolvedValue([])
    mocks.getAllScheduledNotificationsAsync.mockResolvedValue([])
    const { authStore } = await import('../../core/services/auth/auth-store')
    authStore.setAuthed({
      astrologyEnabled: true,
      birthDate: '1990-01-01',
      birthTime: '12:00',
      birthPlace: 'Barcelona, Spain',
      birthPlaceLat: 41.38,
      birthPlaceLng: 2.17,
    } as never)
  })

  it('Given 5 concurrent calls with different args, should run the ephemeris computation at most twice and apply only the last-requested args', async () => {
    const { scheduleAllNotifications } = await import('./notify-scheduler')

    const now = new Date('2026-05-15T18:41:00Z')
    const callArgs = [
      { moonPhase: true, moonSign: false, dailyReminder: false },
      { moonPhase: true, moonSign: false, dailyReminder: false },
      { moonPhase: true, moonSign: false, dailyReminder: false },
      { moonPhase: true, moonSign: false, dailyReminder: false },
      { moonPhase: true, moonSign: true, dailyReminder: false },
    ]

    const promises = callArgs.map((prefs) => scheduleAllNotifications(t, prefs, now))
    await Promise.all(promises)

    expect(mocks.nextMoonPhaseTransitions.mock.calls.length).toBeLessThanOrEqual(2)
    expect(mocks.nextMoonSignTransitions).toHaveBeenCalledTimes(1)
  })

  it('Given a single call, should run the ephemeris computation exactly once', async () => {
    const { scheduleAllNotifications } = await import('./notify-scheduler')
    const now = new Date('2026-05-15T18:41:00Z')

    await scheduleAllNotifications(t, { moonPhase: true, moonSign: false, dailyReminder: false }, now)

    expect(mocks.nextMoonPhaseTransitions).toHaveBeenCalledTimes(1)
  })

  describe('debounce timing (fake timers)', () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('Given a call arriving after the immediate pass finished but before the 800ms debounce window closed, should defer the second pass until the window closes and resolve the caller only then (catches: removing the debounce entirely, and FIX4\'s Promise.resolve() lie)', async () => {
      const { scheduleAllNotifications } = await import('./notify-scheduler')
      const now = new Date('2026-05-15T18:41:00Z')

      const firstPromise = scheduleAllNotifications(
        t,
        { moonPhase: true, moonSign: false, dailyReminder: false },
        now,
      )
      await firstPromise
      expect(mocks.nextMoonPhaseTransitions).toHaveBeenCalledTimes(1)

      let secondSettled = false
      const secondPromise = scheduleAllNotifications(
        t,
        { moonPhase: true, moonSign: true, dailyReminder: false },
        now,
      ).then(() => {
        secondSettled = true
      })

      await vi.advanceTimersByTimeAsync(400)
      expect(mocks.nextMoonPhaseTransitions).toHaveBeenCalledTimes(1)
      expect(secondSettled).toBe(false)

      await vi.advanceTimersByTimeAsync(400)
      await secondPromise

      expect(mocks.nextMoonPhaseTransitions).toHaveBeenCalledTimes(2)
      expect(mocks.nextMoonSignTransitions).toHaveBeenCalledTimes(1)
      expect(secondSettled).toBe(true)
    })

    it('Given a call arriving more than 800ms into a still-running pass, should serialise onto that pass rather than start an independent second one (catches: removing the `if (scheduleAllInFlight) return scheduleAllInFlight` guard)', async () => {
      const { scheduleAllNotifications } = await import('./notify-scheduler')
      const now = new Date('2026-05-15T18:41:00Z')

      const phaseDeferred = createDeferred<never[]>()
      mocks.nextMoonPhaseTransitions.mockReturnValueOnce(phaseDeferred.promise)

      const firstPromise = scheduleAllNotifications(
        t,
        { moonPhase: true, moonSign: false, dailyReminder: false },
        now,
      )

      await vi.advanceTimersByTimeAsync(900)
      expect(mocks.nextMoonPhaseTransitions).toHaveBeenCalledTimes(1)

      const secondPromise = scheduleAllNotifications(
        t,
        { moonPhase: true, moonSign: true, dailyReminder: false },
        now,
      )
      await vi.advanceTimersByTimeAsync(0)
      expect(mocks.nextMoonPhaseTransitions).toHaveBeenCalledTimes(1)

      phaseDeferred.resolve([])
      await Promise.all([firstPromise, secondPromise])

      expect(mocks.nextMoonPhaseTransitions).toHaveBeenCalledTimes(2)
      expect(mocks.nextMoonSignTransitions).toHaveBeenCalledTimes(1)
    })

    it('Given a caller resuming in the microtask gap right as the in-flight pass exits, should still apply its args rather than orphan them (regression for the lost-update fix: reset inFlight synchronously in the same tick the while-loop exits)', async () => {
      const { scheduleAllNotifications } = await import('./notify-scheduler')
      const now = new Date('2026-05-15T18:41:00Z')

      const phaseDeferred = createDeferred<never[]>()
      mocks.nextMoonPhaseTransitions.mockReturnValueOnce(phaseDeferred.promise)

      let cancelCalls = 0
      let raced = false
      const RACE_HOP_COUNT = 5
      mocks.getAllScheduledNotificationsAsync.mockImplementation(async () => {
        cancelCalls += 1
        if (!raced && cancelCalls === 3) {
          raced = true
          void (async () => {
            for (let i = 0; i < RACE_HOP_COUNT; i++) {
              await Promise.resolve()
            }
            void scheduleAllNotifications(
              t,
              { moonPhase: false, moonSign: false, dailyReminder: false },
              now,
            )
          })()
        }
        return []
      })

      const firstPromise = scheduleAllNotifications(
        t,
        { moonPhase: true, moonSign: false, dailyReminder: false },
        now,
      )

      await vi.advanceTimersByTimeAsync(900)
      phaseDeferred.resolve([])
      await firstPromise
      await vi.advanceTimersByTimeAsync(5000)

      expect(cancelCalls).toBe(6)
    })

    it('Given executeScheduleAllNotifications rejects for one pass, should still drain args queued during that pass and should not reject the caller\'s shared promise (regression: a throw must not abandon the queue or the promise)', async () => {
      const { scheduleAllNotifications } = await import('./notify-scheduler')
      const now = new Date('2026-05-15T18:41:00Z')

      const phaseDeferred = createDeferred<never[]>()
      mocks.nextMoonPhaseTransitions.mockReturnValueOnce(phaseDeferred.promise)
      mocks.nextMoonPhaseTransitions.mockResolvedValueOnce([])

      const firstPromise = scheduleAllNotifications(
        t,
        { moonPhase: true, moonSign: false, dailyReminder: false },
        now,
      )

      const secondPromise = scheduleAllNotifications(
        t,
        { moonPhase: true, moonSign: true, dailyReminder: false },
        now,
      )

      phaseDeferred.reject(new Error('sky lookup failed'))

      await expect(firstPromise).resolves.toBeUndefined()
      await expect(secondPromise).resolves.toBeUndefined()

      expect(mocks.nextMoonSignTransitions).toHaveBeenCalledTimes(1)
    })

    it('Given two supersessions while a pass is genuinely in flight, should drain both via repeated while-iterations, not stop after one (catches: `while` narrowed to `if`)', async () => {
      const { scheduleAllNotifications } = await import('./notify-scheduler')
      const now = new Date('2026-05-15T18:41:00Z')

      const phaseDeferred = createDeferred<never[]>()
      mocks.nextMoonPhaseTransitions.mockReturnValueOnce(phaseDeferred.promise)

      const firstPromise = scheduleAllNotifications(
        t,
        { moonPhase: true, moonSign: false, dailyReminder: false },
        now,
      )
      const secondPromise = scheduleAllNotifications(
        t,
        { moonPhase: true, moonSign: false, dailyReminder: false },
        now,
      )
      const thirdPromise = scheduleAllNotifications(
        t,
        { moonPhase: true, moonSign: true, dailyReminder: false },
        now,
      )

      phaseDeferred.resolve([])
      await Promise.all([firstPromise, secondPromise, thirdPromise])

      expect(mocks.nextMoonPhaseTransitions).toHaveBeenCalledTimes(2)
      expect(mocks.nextMoonSignTransitions).toHaveBeenCalledTimes(1)
    })
  })
})

describe('[scheduleMoonPhaseNotifications] interruption safety', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    mocks.getAllScheduledNotificationsAsync.mockResolvedValue([])
  })

  it('Given the ephemeris compute is abandoned mid-pass, should never have cancelled the previously-armed schedule (cancel only happens after compute finishes)', async () => {
    const { scheduleMoonPhaseNotifications } = await import('./notify-scheduler')
    const deferred = createDeferred<never[]>()
    mocks.nextMoonPhaseTransitions.mockReturnValueOnce(deferred.promise)
    const now = new Date('2026-05-15T18:41:00Z')

    const pending = scheduleMoonPhaseNotifications(t, now)
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()

    expect(mocks.cancelScheduledNotificationAsync).not.toHaveBeenCalled()
    expect(mocks.getAllScheduledNotificationsAsync).not.toHaveBeenCalled()

    deferred.resolve([])
    await pending

    expect(mocks.getAllScheduledNotificationsAsync).toHaveBeenCalled()
  })
})

describe('[scheduleAllNotifications] schedule-time cap enforcement (FIX2)', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    mocks.getAllScheduledNotificationsAsync.mockResolvedValue([])
  })

  it('Given a moon-sign candidate lands under 24h from an armed moon-phase notification on a different calendar day, should drop the sign candidate rather than double up', async () => {
    const { scheduleAllNotifications } = await import('./notify-scheduler')
    const now = new Date('2026-05-15T18:41:00Z')

    mocks.nextMoonPhaseTransitions.mockResolvedValue([
      { phase: 'full', at: new Date('2026-05-19T14:00:00Z') },
    ])
    mocks.nextMoonSignTransitions.mockResolvedValue([
      { sign: 'Aries', at: new Date('2026-05-20T09:00:00Z') },
    ])

    await scheduleAllNotifications(
      t,
      { moonPhase: true, moonSign: true, dailyReminder: false },
      now,
    )

    const identifiers = mocks.scheduleNotificationAsync.mock.calls.map(
      ([request]) => request.identifier,
    )
    expect(identifiers.some((id) => id.startsWith('tides-moon-phase-'))).toBe(true)
    expect(identifiers.some((id) => id.startsWith('tides-moon-sign-'))).toBe(false)
  })

  it('Given more moon-phase transitions than the 2/week ceiling allows within a rolling window, should only arm two of them', async () => {
    const { scheduleMoonPhaseNotifications } = await import('./notify-scheduler')
    const now = new Date('2026-05-01T12:00:00Z')

    mocks.nextMoonPhaseTransitions.mockResolvedValue([
      { phase: 'full', at: new Date('2026-05-05T14:00:00Z') },
      { phase: 'thirdQuarter', at: new Date('2026-05-08T14:00:00Z') },
      { phase: 'new', at: new Date('2026-05-11T14:00:00Z') },
    ])

    const { times } = await scheduleMoonPhaseNotifications(t, now)

    expect(times).toHaveLength(2)
    expect(mocks.scheduleNotificationAsync).toHaveBeenCalledTimes(2)
  })
})

describe('[scheduleAllNotifications] abandons a stale generation after a sign-out cancel (FIX7 item 2)', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    mocks.getAllScheduledNotificationsAsync.mockResolvedValue([])
  })

  it('Given a schedule pass is in-flight mid-compute when cancelAllScheduledNotifications runs, should never re-arm anything once the pass finishes', async () => {
    const { scheduleAllNotifications, cancelAllScheduledNotifications } = await import(
      './notify-scheduler'
    )
    const now = new Date('2026-05-15T18:41:00Z')
    const deferred = createDeferred<MoonPhaseTransition[]>()
    mocks.nextMoonPhaseTransitions.mockReturnValueOnce(deferred.promise)

    const pending = scheduleAllNotifications(
      t,
      { moonPhase: true, moonSign: false, dailyReminder: false },
      now,
    )
    await Promise.resolve()
    await Promise.resolve()

    await cancelAllScheduledNotifications()
    deferred.resolve([
      { phase: 'full', at: new Date('2026-05-19T14:00:00Z') },
    ])
    await pending

    expect(mocks.scheduleNotificationAsync).not.toHaveBeenCalled()
  })
})

describe('[scheduleAllNotifications] the daily reminder honours the shared one-per-day cap', () => {
  const REMINDER_PREFIX = 'tides-daily-reminder-'
  const midday = new Date('2026-05-19T12:00:00')
  const earlierToday = new Date('2026-05-19T09:00:00')

  const armedReminderDayKeys = (): string[] =>
    mocks.scheduleNotificationAsync.mock.calls
      .map(([request]) => request.identifier)
      .filter((identifier) => identifier.startsWith(REMINDER_PREFIX))
      .map((identifier) => localDayKey(new Date(identifier.slice(REMINDER_PREFIX.length))))

  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    mocks.getAllScheduledNotificationsAsync.mockResolvedValue([])
    mocks.nextMoonPhaseTransitions.mockResolvedValue([])
    mocks.nextMoonSignTransitions.mockResolvedValue([])
    mocks.getNotifyPrefs.mockResolvedValue({
      lastFiredAt: null,
      dailyReminderFiredAt: null,
    })
  })

  it('Given another trigger already fired today, should not re-arm today\'s reminder even though the reminder\'s own stamp is empty', async () => {
    const { scheduleAllNotifications } = await import('./notify-scheduler')
    mocks.getNotifyPrefs.mockResolvedValue({
      lastFiredAt: earlierToday.toISOString(),
      dailyReminderFiredAt: null,
    })

    await scheduleAllNotifications(
      t,
      { moonPhase: false, moonSign: false, dailyReminder: true },
      midday,
    )

    const dayKeys = armedReminderDayKeys()
    expect(dayKeys).not.toContain(localDayKey(midday))
    expect(dayKeys.length).toBeGreaterThan(0)
  })

  it('Given only the reminder\'s own stamp is set for today (prefs written before the shared stamp existed), should still skip today', async () => {
    const { scheduleAllNotifications } = await import('./notify-scheduler')
    mocks.getNotifyPrefs.mockResolvedValue({
      lastFiredAt: null,
      dailyReminderFiredAt: earlierToday.toISOString(),
    })

    await scheduleAllNotifications(
      t,
      { moonPhase: false, moonSign: false, dailyReminder: true },
      midday,
    )

    expect(armedReminderDayKeys()).not.toContain(localDayKey(midday))
  })

  it('Given nothing fired today, should still arm today\'s reminder', async () => {
    const { scheduleAllNotifications } = await import('./notify-scheduler')

    await scheduleAllNotifications(
      t,
      { moonPhase: false, moonSign: false, dailyReminder: true },
      midday,
    )

    expect(armedReminderDayKeys()).toContain(localDayKey(midday))
  })
})

describe('[getPermissionState]', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
  })

  it('Given the OS reports granted, should report granted with askability irrelevant', async () => {
    mocks.getPermissionsAsync.mockResolvedValueOnce({ granted: true, canAskAgain: true })
    const { getPermissionState } = await import('./notify-scheduler')

    await expect(getPermissionState()).resolves.toEqual({ granted: true, canAskAgain: true })
  })

  it('Given the OS reports not granted but askable, should surface canAskAgain true', async () => {
    mocks.getPermissionsAsync.mockResolvedValueOnce({ granted: false, canAskAgain: true })
    const { getPermissionState } = await import('./notify-scheduler')

    await expect(getPermissionState()).resolves.toEqual({ granted: false, canAskAgain: true })
  })

  it('Given the OS reports not granted and not askable (USER_FIXED), should surface canAskAgain false', async () => {
    mocks.getPermissionsAsync.mockResolvedValueOnce({ granted: false, canAskAgain: false })
    const { getPermissionState } = await import('./notify-scheduler')

    await expect(getPermissionState()).resolves.toEqual({ granted: false, canAskAgain: false })
  })

  it('Given the native call rejects, should resolve to null rather than reject (a caller awaiting this must never be wedged)', async () => {
    mocks.getPermissionsAsync.mockRejectedValueOnce(new Error('native bridge unavailable'))
    const { getPermissionState } = await import('./notify-scheduler')

    await expect(getPermissionState()).resolves.toBeNull()
  })
})

describe('[scheduleAllNotifications] refuses moonSign when the astrology layer is off (H2)', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    mocks.getAllScheduledNotificationsAsync.mockResolvedValue([])
  })

  afterEach(async () => {
    const { authStore } = await import('../../core/services/auth/auth-store')
    authStore.setGuest()
  })

  const layerOffUser = {
    id: 'u1',
    email: 'someone@example.com',
    language: 'en',
    theme: 'dark',
    createdAt: '2026-01-01T00:00:00.000Z',
    locationLabel: null,
    locationLat: null,
    locationLng: null,
    birthDate: '1990-01-01',
    birthTime: '12:00',
    birthPlace: 'Barcelona, Spain',
    birthPlaceLat: 41.38,
    birthPlaceLng: 2.17,
    name: null,
    onboardedAt: null,
    natalChart: null,
    aiReflectionsEnabled: true,
    resurfacingEnabled: true,
    astrologyEnabled: false,
    isPremium: false,
    trialEndsAt: null,
    paywallEnabled: false,
    reflectionLens: 'gestalt',
  } as Parameters<typeof import('../../core/services/auth/auth-store').authStore.setAuthed>[0]

  it('Given the stored pref is true but the astrology layer is off, should never schedule a moon-sign notification', async () => {
    const { authStore } = await import('../../core/services/auth/auth-store')
    authStore.setAuthed(layerOffUser)

    const { scheduleAllNotifications } = await import('./notify-scheduler')
    const now = new Date('2026-05-15T18:41:00Z')

    mocks.nextMoonSignTransitions.mockResolvedValue([
      { sign: 'Aries', at: new Date('2026-05-16T09:00:00Z') },
    ])

    await scheduleAllNotifications(
      t,
      { moonPhase: false, moonSign: true, dailyReminder: false },
      now,
    )

    expect(mocks.nextMoonSignTransitions).not.toHaveBeenCalled()
    const identifiers = mocks.scheduleNotificationAsync.mock.calls.map(
      ([request]) => request.identifier,
    )
    expect(identifiers.some((id) => id.startsWith('tides-moon-sign-'))).toBe(false)
  })

  it('Given the astrology layer is off, should cancel any previously-armed moon-sign notifications rather than leave them scheduled', async () => {
    const { authStore } = await import('../../core/services/auth/auth-store')
    authStore.setAuthed(layerOffUser)

    const { scheduleAllNotifications } = await import('./notify-scheduler')
    const now = new Date('2026-05-15T18:41:00Z')

    mocks.getAllScheduledNotificationsAsync.mockResolvedValue([
      { identifier: 'tides-moon-sign-2026-05-16T09:00:00.000Z' },
    ])

    await scheduleAllNotifications(
      t,
      { moonPhase: false, moonSign: true, dailyReminder: false },
      now,
    )

    expect(mocks.cancelScheduledNotificationAsync).toHaveBeenCalledWith(
      'tides-moon-sign-2026-05-16T09:00:00.000Z',
    )
  })

  it('Given the astrology layer is back on, should schedule moon-sign notifications again from the same unmutated pref', async () => {
    const { authStore } = await import('../../core/services/auth/auth-store')
    authStore.setAuthed({ ...layerOffUser, astrologyEnabled: true })

    const { scheduleAllNotifications } = await import('./notify-scheduler')
    const now = new Date('2026-05-15T18:41:00Z')

    mocks.nextMoonSignTransitions.mockResolvedValue([
      { sign: 'Aries', at: new Date('2026-05-16T09:00:00Z') },
    ])

    await scheduleAllNotifications(
      t,
      { moonPhase: false, moonSign: true, dailyReminder: false },
      now,
    )

    const identifiers = mocks.scheduleNotificationAsync.mock.calls.map(
      ([request]) => request.identifier,
    )
    expect(identifiers.some((id) => id.startsWith('tides-moon-sign-'))).toBe(true)
  })
})

describe('[scheduleAllNotifications] platform without astrology', () => {
  const astrologyOnUser = {
    id: 'u1',
    astrologyEnabled: true,
    birthDate: '1990-01-01',
    birthTime: '12:00',
    birthPlace: 'Barcelona, Spain',
    birthPlaceLat: 41.38,
    birthPlaceLng: 2.17,
  } as unknown as Parameters<
    typeof import('../../core/services/auth/auth-store').authStore.setAuthed
  >[0]
  const now = new Date('2026-05-15T18:41:00Z')
  const storedPrefs = { moonPhase: false, moonSign: true, dailyReminder: false }

  beforeEach(async () => {
    vi.resetModules()
    vi.clearAllMocks()
    mocks.nextMoonPhaseTransitions.mockResolvedValue([])
    mocks.nextMoonSignTransitions.mockResolvedValue([
      { sign: 'Aries', at: new Date('2026-05-16T09:00:00Z') },
    ])
    mocks.getAllScheduledNotificationsAsync.mockResolvedValue([])
    const { authStore } = await import('../../core/services/auth/auth-store')
    authStore.setAuthed(astrologyOnUser)
  })

  afterEach(() => {
    mocks.carriesAstrology = true
  })

  it('Given a platform that carries astrology, should schedule the moon-sign notification as before', async () => {
    mocks.carriesAstrology = true
    const { scheduleAllNotifications } = await import('./notify-scheduler')

    await scheduleAllNotifications(t, { ...storedPrefs }, now)

    const identifiers = mocks.scheduleNotificationAsync.mock.calls.map(
      ([request]) => request.identifier,
    )
    expect(identifiers.some((id) => id.startsWith('tides-moon-sign-'))).toBe(true)
  })

  it('Given an astrology-on user whose stored pref is true, should never schedule a moon-sign notification', async () => {
    mocks.carriesAstrology = false
    const { scheduleAllNotifications } = await import('./notify-scheduler')

    await scheduleAllNotifications(t, { ...storedPrefs }, now)

    expect(mocks.nextMoonSignTransitions).not.toHaveBeenCalled()
    const identifiers = mocks.scheduleNotificationAsync.mock.calls.map(
      ([request]) => request.identifier,
    )
    expect(identifiers.some((id) => id.startsWith('tides-moon-sign-'))).toBe(false)
  })

  it('Given a moon-sign notification armed by an earlier pass, should cancel it on the next reconcile', async () => {
    mocks.carriesAstrology = false
    mocks.getAllScheduledNotificationsAsync.mockResolvedValue([
      { identifier: 'tides-moon-sign-2026-05-16T09:00:00.000Z' },
    ])
    const { scheduleAllNotifications } = await import('./notify-scheduler')

    await scheduleAllNotifications(t, { ...storedPrefs }, now)

    expect(mocks.cancelScheduledNotificationAsync).toHaveBeenCalledWith(
      'tides-moon-sign-2026-05-16T09:00:00.000Z',
    )
  })

  it('Given the stored moon-sign pref, should leave it untouched', async () => {
    mocks.carriesAstrology = false
    const prefs = { ...storedPrefs }
    const { scheduleAllNotifications } = await import('./notify-scheduler')

    await scheduleAllNotifications(t, prefs, now)

    expect(prefs).toEqual(storedPrefs)
    expect(mocks.setNotifyPrefs).not.toHaveBeenCalled()
    const toggleKeys = ['master', 'moonPhase', 'moonSign', 'newInsight', 'dailyReminder'] as const
    const stored = { ...DEFAULT_NOTIFY_PREFS, master: true, moonSign: true, dailyReminder: true }
    for (const [updater] of mocks.updateNotifyPrefs.mock.calls) {
      const next = updater(stored)
      for (const key of toggleKeys) expect(next[key]).toBe(stored[key])
    }
    expect(mocks.clearNotifyPrefs).not.toHaveBeenCalled()
  })

  it('Given moon phase and the daily reminder on, should still schedule both', async () => {
    mocks.carriesAstrology = false
    mocks.nextMoonPhaseTransitions.mockResolvedValue([
      { phase: 'full', at: new Date('2026-05-16T09:00:00Z') } as MoonPhaseTransition,
    ])
    const { scheduleAllNotifications } = await import('./notify-scheduler')

    await scheduleAllNotifications(
      t,
      { moonPhase: true, moonSign: true, dailyReminder: true },
      now,
    )

    const identifiers = mocks.scheduleNotificationAsync.mock.calls.map(
      ([request]) => request.identifier,
    )
    expect(identifiers.some((id) => id.startsWith('tides-moon-phase-'))).toBe(true)
    expect(identifiers.some((id) => id.startsWith('tides-daily-reminder-'))).toBe(true)
  })
})
