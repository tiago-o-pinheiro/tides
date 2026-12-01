import { useCallback, useEffect, useRef } from 'react'
import {
  cancelAllScheduledNotifications,
  getNotifyPrefs,
  hasNotificationPermission,
  scheduleAllNotifications,
  type UseNotifyPrefsResult,
} from '../../../notifications'
import { type TranslateFn } from '../../../language'


const RESCHEDULE_DEBOUNCE_MS = 800

type UseSettingsReminderHourArgs = {
  notifications: UseNotifyPrefsResult
  t: TranslateFn
}

export const useSettingsReminderHour = ({
  notifications,
  t,
}: UseSettingsReminderHourArgs) => {
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const rescheduleFromDisk = useCallback(async () => {
    const prefs = await getNotifyPrefs()
    if (!prefs.master) {
      await cancelAllScheduledNotifications()
      return
    }
    if (!(await hasNotificationPermission())) return
    await scheduleAllNotifications(t, {
      moonPhase: prefs.moonPhase,
      moonSign: prefs.moonSign,
      dailyReminder: prefs.dailyReminder,
      dailyReminderHour: prefs.dailyReminderHour,
    })
  }, [t])

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
        debounceRef.current = null
        void rescheduleFromDisk()
      }
    }
  }, [rescheduleFromDisk])

  const handleHourChange = useCallback(
    (nextHour: number) => {
      void notifications.update((prev) => ({
        ...prev,
        dailyReminderHour: nextHour,
      }))
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        debounceRef.current = null
        void rescheduleFromDisk()
      }, RESCHEDULE_DEBOUNCE_MS)
    },
    [notifications, rescheduleFromDisk],
  )

  return { handleHourChange } as const
}
