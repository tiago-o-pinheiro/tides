import type { TranslateFn } from '../language/use-translate'
import {
  canFireNow,
  recordFiredInPrefs,
  unrecordedPastPhaseTimes,
  releaseCadenceReservation,
  type CadenceReservation,
  type CadenceTrigger,
} from './notify-cadence'
import { getNotifyPrefs, updateNotifyPrefs } from './notify-prefs'
import {
  DEFAULT_CHANNEL_ID,
  cancelAllScheduledNotifications,
  cancelTodayDailyReminder,
  hasNotificationPermission,
  listPendingMoonPhaseTimes,
  loadNotifications,
  requestPermissionIfNeeded,
  scheduleAllNotifications,
} from './notify-scheduler'

const listPendingAndUnrecordedPhaseTimes = async (now: Date): Promise<Date[]> => {
  const [pending, prefs] = await Promise.all([listPendingMoonPhaseTimes(), getNotifyPrefs()])
  const byTime = new Map<number, Date>()
  for (const at of [...pending, ...unrecordedPastPhaseTimes(prefs, now)]) {
    byTime.set(at.getTime(), at)
  }
  return [...byTime.values()]
}

export const presentNotificationNow = async (
  trigger: CadenceTrigger,
  title: string,
  body: string,
): Promise<boolean> => {
  const Notifications = await loadNotifications()
  if (!Notifications) return false
  if (!(await hasNotificationPermission())) return false
  const now = new Date()
  const pendingCappedAt =
    trigger === 'newInsight' ? await listPendingAndUnrecordedPhaseTimes(now) : []
  const claimed: { reservation: CadenceReservation | null } = { reservation: null }
  await updateNotifyPrefs((prev) => {
    const decision = canFireNow(prev, trigger, now, pendingCappedAt)
    if (!decision.allowed) return prev
    const recorded = recordFiredInPrefs(prev, now, trigger)
    claimed.reservation = { before: prev, recorded }
    return recorded
  })
  const reservation = claimed.reservation
  if (!reservation) return false
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { trigger },
      },
      trigger: null,
    })
  } catch {
    await updateNotifyPrefs((current) => releaseCadenceReservation(current, reservation))
    return false
  }
  void cancelTodayDailyReminder()
  return true
}

export const presentNotificationNowForDev = async (
  title: string,
  body: string,
  delaySeconds = 0,
): Promise<boolean> => {
  const Notifications = await loadNotifications()
  if (!Notifications) return false
  if ((await requestPermissionIfNeeded()) !== 'granted') return false
  const trigger =
    delaySeconds > 0
      ? {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: delaySeconds,
          repeats: false,
          channelId: DEFAULT_CHANNEL_ID,
        }
      : null
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { trigger: 'dev' },
      },
      trigger,
    })
  } catch {
    return false
  }
  return true
}

let _foregroundHandlerSet = false
export const configureForegroundHandler = async (): Promise<void> => {
  if (_foregroundHandlerSet) return
  const Notifications = await loadNotifications()
  if (!Notifications) return
  _foregroundHandlerSet = true
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: false,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  })
}

const isOwnMoonTrigger = (
  trigger: unknown,
): trigger is 'moonPhase' | 'moonSign' | 'dailyReminder' =>
  trigger === 'moonPhase' || trigger === 'moonSign' || trigger === 'dailyReminder'

const handleMoonNotificationFired = async (
  trigger: 'moonPhase' | 'moonSign' | 'dailyReminder',
  t: TranslateFn,
): Promise<void> => {
  const next = await updateNotifyPrefs((current) =>
    recordFiredInPrefs(current, new Date(), trigger),
  )
  if (!next.master) {
    await cancelAllScheduledNotifications()
    return
  }
  if (!(await hasNotificationPermission())) return
  await scheduleAllNotifications(t, {
    moonPhase: next.moonPhase,
    moonSign: next.moonSign,
    dailyReminder: next.dailyReminder,
    dailyReminderHour: next.dailyReminderHour,
  })
}

const handledNotificationIdentifiers = new Set<string>()

const claimHandling = (identifier: string | null): boolean => {
  if (identifier === null) return true
  if (handledNotificationIdentifiers.has(identifier)) return false
  handledNotificationIdentifiers.add(identifier)
  return true
}

export const subscribeMoonNotificationFired = async (
  t: TranslateFn,
): Promise<() => void> => {
  const Notifications = await loadNotifications()
  if (!Notifications) return () => {}
  await configureForegroundHandler()

  try {
    const last = await Notifications.getLastNotificationResponseAsync()
    const identifier = last?.notification.request.identifier ?? null
    const trig = last?.notification.request.content.data?.trigger
    if (isOwnMoonTrigger(trig) && claimHandling(identifier)) {
      void handleMoonNotificationFired(trig, t)
    }
  } catch {
  }

  const sub = Notifications.addNotificationReceivedListener((notification) => {
    const identifier = notification.request.identifier ?? null
    const trig = notification.request.content.data?.trigger
    if (isOwnMoonTrigger(trig) && claimHandling(identifier)) {
      void handleMoonNotificationFired(trig, t)
    }
  })
  return () => sub.remove()
}
