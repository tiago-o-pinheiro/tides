import { fellOnSameLocalDay, withoutFutureArmedPhaseTimes } from '../notify-cadence'
import { updateNotifyPrefs } from '../notify-prefs'
import { bumpScheduleGeneration } from './generation'
import { loadNotifications } from './runtime'
import {
  DAILY_REMINDER_ID_PREFIX,
  MOON_PHASE_ID_PREFIX,
  MOON_SIGN_ID_PREFIX,
} from './copy'

const cancelByPrefix = async (prefix: string): Promise<void> => {
  const Notifications = await loadNotifications()
  if (!Notifications) return
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync()
    const ours = scheduled.filter((n) => n.identifier?.startsWith(prefix))
    await Promise.allSettled(
      ours.map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
    )
  } catch {
  }
}

const dropFutureArmedPhaseTimes = async (): Promise<void> => {
  await updateNotifyPrefs((current) => withoutFutureArmedPhaseTimes(current, new Date()))
}

export const cancelAllMoonPhaseNotifications = async (): Promise<void> => {
  await cancelByPrefix(MOON_PHASE_ID_PREFIX)
  await dropFutureArmedPhaseTimes()
}

export const cancelAllMoonSignNotifications = (): Promise<void> =>
  cancelByPrefix(MOON_SIGN_ID_PREFIX)

export const cancelAllDailyReminderNotifications = (): Promise<void> =>
  cancelByPrefix(DAILY_REMINDER_ID_PREFIX)

export const cancelTodayDailyReminder = async (): Promise<void> => {
  const Notifications = await loadNotifications()
  if (!Notifications) return
  try {
    const now = new Date()
    const scheduled = await Notifications.getAllScheduledNotificationsAsync()
    const todays = scheduled.filter((n) => {
      if (!n.identifier?.startsWith(DAILY_REMINDER_ID_PREFIX)) return false
      const iso = n.identifier.slice(DAILY_REMINDER_ID_PREFIX.length)
      const at = new Date(iso)
      return !Number.isNaN(at.getTime()) && fellOnSameLocalDay(at, now)
    })
    await Promise.allSettled(
      todays.map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
    )
  } catch {
  }
}

export const cancelAllScheduledNotifications = async (): Promise<void> => {
  bumpScheduleGeneration()
  await dropFutureArmedPhaseTimes()
  const Notifications = await loadNotifications()
  if (!Notifications) return
  try {
    await Notifications.cancelAllScheduledNotificationsAsync()
  } catch {
  }
}

export const listPendingMoonPhaseTimes = async (): Promise<Date[]> => {
  const Notifications = await loadNotifications()
  if (!Notifications) return []
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync()
    return scheduled
      .filter((n) => n.identifier?.startsWith(MOON_PHASE_ID_PREFIX))
      .map((n) => new Date(n.identifier.slice(MOON_PHASE_ID_PREFIX.length)))
      .filter((at) => !Number.isNaN(at.getTime()))
  } catch {
    return []
  }
}
