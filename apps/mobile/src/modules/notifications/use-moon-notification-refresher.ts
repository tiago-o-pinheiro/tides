import { useEffect } from 'react'
import { AppState, type AppStateStatus } from 'react-native'
import { getNotifyPrefs, type NotifyPrefs } from './notify-prefs'
import {
  cancelAllScheduledNotifications,
  scheduleAllNotifications,
} from './notify-scheduler'
import { subscribeMoonNotificationFired } from './notify-presenter'
import type { TranslateFn } from '../language/use-translate'


type UseMoonNotificationRefresherInput = {
  prefs: NotifyPrefs
  permissionGranted: boolean
  loaded: boolean
  t: TranslateFn
  astrologyEnabled: boolean
}

const anyTriggerOn = (prefs: NotifyPrefs): boolean =>
  prefs.moonPhase || prefs.moonSign || prefs.dailyReminder

const scheduleFor = (t: TranslateFn, prefs: NotifyPrefs): Promise<void> =>
  scheduleAllNotifications(t, {
    moonPhase: prefs.moonPhase,
    moonSign: prefs.moonSign,
    dailyReminder: prefs.dailyReminder,
    dailyReminderHour: prefs.dailyReminderHour,
  })

export const useMoonNotificationRefresher = ({
  prefs,
  permissionGranted,
  loaded,
  t,
  astrologyEnabled,
}: UseMoonNotificationRefresherInput): void => {
  useEffect(() => {
    let unsubscribe: (() => void) | null = null
    let cancelled = false
    void (async () => {
      const off = await subscribeMoonNotificationFired(t)
      if (cancelled) {
        off()
        return
      }
      unsubscribe = off
    })()
    return () => {
      cancelled = true
      unsubscribe?.()
    }
  }, [t])

  useEffect(() => {
    if (!loaded) return
    if (!prefs.master) {
      void cancelAllScheduledNotifications()
      return
    }
    if (!permissionGranted) return
    if (!anyTriggerOn(prefs)) return
    void scheduleFor(t, prefs)
    // astrologyEnabled is not a notify pref, but a layer toggle must force
    // this same reschedule pass — off cancels an armed moon-sign notification
    // immediately rather than waiting for the next natural pass; on re-arms
    // from this exact unmutated prefs object (H2).
  }, [
    loaded,
    prefs.master,
    prefs.moonPhase,
    prefs.moonSign,
    prefs.dailyReminder,
    prefs.dailyReminderHour,
    permissionGranted,
    astrologyEnabled,
    t,
  ])

  useEffect(() => {
    if (!prefs.master) return

    const handleChange = (next: AppStateStatus) => {
      if (next === 'background') {
        if (!permissionGranted) return
        void (async () => {
          const freshPrefs = await getNotifyPrefs()
          if (!freshPrefs.master || !anyTriggerOn(freshPrefs)) {
            await cancelAllScheduledNotifications()
          }
        })()
        return
      }
      if (next !== 'active') return
      if (!permissionGranted) return
      void (async () => {
        const freshPrefs = await getNotifyPrefs()
        if (!freshPrefs.master || !anyTriggerOn(freshPrefs)) {
          await cancelAllScheduledNotifications()
          return
        }
        await scheduleFor(t, freshPrefs)
      })()
    }

    const subscription = AppState.addEventListener('change', handleChange)
    return () => {
      subscription.remove()
    }
  }, [
    prefs.master,
    prefs.moonPhase,
    prefs.moonSign,
    prefs.dailyReminder,
    prefs.dailyReminderHour,
    permissionGranted,
    t,
  ])
}
