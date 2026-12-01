import { Platform } from 'react-native'
import { isPlatformFeatureAvailable } from '@tides/models'
import type { TranslateFn } from '../../language/use-translate'
import { authStore } from '../../../core/services/auth/auth-store'
import { astrologyOn } from '../../tides/lib/astrology-on'
import { DAILY_REMINDER_HOUR } from '../daily-reminder-planner'
import { currentScheduleGeneration } from './generation'
import {
  type ArmedMoonWindow,
  scheduleDailyReminderNotifications,
  scheduleMoonPhaseNotifications,
  scheduleMoonSignNotifications,
} from './triggers'
import {
  cancelAllDailyReminderNotifications,
  cancelAllMoonPhaseNotifications,
  cancelAllMoonSignNotifications,
} from './cancel'

const SCHEDULE_ALL_DEBOUNCE_MS = 800

type ScheduleAllNotificationsPrefs = {
  moonPhase: boolean
  moonSign: boolean
  dailyReminder: boolean
  dailyReminderHour?: number
}

const executeScheduleAllNotifications = async (
  t: TranslateFn,
  prefs: ScheduleAllNotificationsPrefs,
  now: Date,
): Promise<void> => {
  const generation = currentScheduleGeneration()
  // The stored moonSign pref is never touched here — turning the astrology
  // layer off only refuses to *schedule* it, per H2. If the layer comes back
  // on, the pref the user set is exactly what fires again, unasked.
  const user = authStore.getState().user
  const astrologyEnabled = astrologyOn(user, isPlatformFeatureAvailable('astrology', Platform.OS))
  const phaseWindow = prefs.moonPhase
    ? await scheduleMoonPhaseNotifications(t, now, generation)
    : await (async () => {
        await cancelAllMoonPhaseNotifications()
        return { dayKeys: new Set<string>(), times: [] } satisfies ArmedMoonWindow
      })()
  const signWindow = prefs.moonSign && astrologyEnabled
    ? await scheduleMoonSignNotifications(t, phaseWindow, now, generation)
    : await (async () => {
        await cancelAllMoonSignNotifications()
        return { dayKeys: new Set<string>(), times: [] } satisfies ArmedMoonWindow
      })()
  if (prefs.dailyReminder) {
    const moonDays = new Set<string>([...phaseWindow.dayKeys, ...signWindow.dayKeys])
    await scheduleDailyReminderNotifications(
      t,
      moonDays,
      now,
      prefs.dailyReminderHour ?? DAILY_REMINDER_HOUR,
      generation,
    )
  } else {
    await cancelAllDailyReminderNotifications()
  }
}

type ScheduleAllNotificationsArgs = {
  t: TranslateFn
  prefs: ScheduleAllNotificationsPrefs
  now?: Date | undefined
}

let scheduleAllInFlight: Promise<void> | null = null
let scheduleAllPendingArgs: ScheduleAllNotificationsArgs | null = null
let scheduleAllDebounceTimer: ReturnType<typeof setTimeout> | null = null
let scheduleAllDebounceWaiters: Array<() => void> = []

const runScheduleAllPass = (): Promise<void> => {
  const loop = async (): Promise<void> => {
    try {
      while (scheduleAllPendingArgs) {
        const args = scheduleAllPendingArgs
        scheduleAllPendingArgs = null
        try {
          await executeScheduleAllNotifications(args.t, args.prefs, args.now ?? new Date())
        } catch {
        }
      }
    } finally {
      scheduleAllInFlight = null
    }
  }
  const promise = loop()
  scheduleAllInFlight = promise
  return promise
}

const flushDebounceWaiters = (settle: Promise<void>): void => {
  const waiters = scheduleAllDebounceWaiters
  scheduleAllDebounceWaiters = []
  if (waiters.length === 0) return
  void settle.finally(() => {
    waiters.forEach((resolve) => resolve())
  })
}

export const scheduleAllNotifications = (
  t: TranslateFn,
  prefs: ScheduleAllNotificationsPrefs,
  now?: Date,
): Promise<void> => {
  scheduleAllPendingArgs = { t, prefs, now }

  if (scheduleAllInFlight) return scheduleAllInFlight

  if (scheduleAllDebounceTimer) {
    return new Promise<void>((resolve) => {
      scheduleAllDebounceWaiters.push(resolve)
    })
  }

  scheduleAllDebounceTimer = setTimeout(() => {
    scheduleAllDebounceTimer = null
    if (scheduleAllPendingArgs && !scheduleAllInFlight) {
      const pending = scheduleAllPendingArgs
      const settle = scheduleAllNotifications(pending.t, pending.prefs, pending.now)
      flushDebounceWaiters(settle)
    } else if (scheduleAllInFlight) {
      flushDebounceWaiters(scheduleAllInFlight)
    } else {
      flushDebounceWaiters(Promise.resolve())
    }
  }, SCHEDULE_ALL_DEBOUNCE_MS)

  return runScheduleAllPass()
}
