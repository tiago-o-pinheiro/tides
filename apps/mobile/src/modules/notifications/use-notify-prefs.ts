import { useCallback, useEffect, useRef, useState } from 'react'
import { AppState, type AppStateStatus } from 'react-native'
import {
  DEFAULT_NOTIFY_PREFS,
  getNotifyPrefs,
  updateNotifyPrefs,
  type NotifyPrefs,
} from './notify-prefs'
import {
  getPermissionState,
  requestPermissionIfNeeded,
  type NotificationPermissionSnapshot,
} from './notify-scheduler'


export type NotificationPermissionStatus = 'granted' | 'askable' | 'blocked' | 'unknown'

export type UseNotifyPrefsResult = {
  prefs: NotifyPrefs
  loaded: boolean
  permissionGranted: boolean
  permission: NotificationPermissionStatus
  requestPermission: () => Promise<void>
  update: (updater: (prev: NotifyPrefs) => NotifyPrefs) => Promise<void>
}

const derivePermission = (
  snapshot: NotificationPermissionSnapshot | null,
): NotificationPermissionStatus => {
  if (!snapshot) return 'unknown'
  if (snapshot.granted) return 'granted'
  if (snapshot.canAskAgain) return 'askable'
  return 'blocked'
}

const arePrefsEqual = (a: NotifyPrefs, b: NotifyPrefs): boolean =>
  a.master === b.master &&
  a.moonPhase === b.moonPhase &&
  a.moonSign === b.moonSign &&
  a.newInsight === b.newInsight &&
  a.dailyReminder === b.dailyReminder &&
  a.dailyReminderHour === b.dailyReminderHour &&
  a.lastFiredAt === b.lastFiredAt &&
  a.firedThisWeek === b.firedThisWeek &&
  a.weekResetAt === b.weekResetAt &&
  a.dailyReminderFiredAt === b.dailyReminderFiredAt &&
  a.seenInsightIds.length === b.seenInsightIds.length &&
  a.seenInsightIds.every((id, idx) => id === b.seenInsightIds[idx])

export const useNotifyPrefs = (): UseNotifyPrefsResult => {
  const [prefs, setPrefs] = useState<NotifyPrefs>(DEFAULT_NOTIFY_PREFS)
  const [loaded, setLoaded] = useState(false)
  const [permission, setPermission] = useState<NotificationPermissionStatus>('unknown')

  const prefsRef = useRef(prefs)
  const loadedRef = useRef(loaded)
  const permissionRef = useRef(permission)

  const commitPrefs = useCallback((next: NotifyPrefs) => {
    if (arePrefsEqual(prefsRef.current, next)) return
    prefsRef.current = next
    setPrefs(next)
  }, [])

  const commitLoaded = useCallback(() => {
    if (loadedRef.current) return
    loadedRef.current = true
    setLoaded(true)
  }, [])

  const commitPermission = useCallback((next: NotificationPermissionStatus) => {
    if (permissionRef.current === next) return
    permissionRef.current = next
    setPermission(next)
  }, [])

  const refreshPermission = useCallback(async () => {
    const snapshot = await getPermissionState()
    commitPermission(derivePermission(snapshot))
  }, [commitPermission])

  useEffect(() => {
    let cancelled = false

    const syncFromDisk = async () => {
      const [storedPrefs, snapshot] = await Promise.all([
        getNotifyPrefs(),
        getPermissionState(),
      ])
      if (cancelled) return
      commitPrefs(storedPrefs)
      commitPermission(derivePermission(snapshot))
      commitLoaded()
    }

    void syncFromDisk()

    const handleAppStateChange = (next: AppStateStatus) => {
      if (next !== 'active') return
      void syncFromDisk()
    }

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    )
    return () => {
      cancelled = true
      subscription.remove()
    }
  }, [commitLoaded, commitPermission, commitPrefs])

  const update = useCallback(
    (updater: (prev: NotifyPrefs) => NotifyPrefs): Promise<void> => {
      const snapshot = prefsRef.current
      const optimistic = updater(snapshot)
      commitPrefs(optimistic)

      return updateNotifyPrefs((prev) =>
        arePrefsEqual(prev, snapshot) ? optimistic : updater(prev),
      ).then(
        (next) => {
          commitPrefs(next)
        },
        async (error) => {
          commitPrefs(await getNotifyPrefs())
          throw error
        },
      )
    },
    [commitPrefs],
  )

  const requestPermission = useCallback(async () => {
    const result = await requestPermissionIfNeeded()
    if (result === 'denied') {
      await update((prev) => ({ ...prev, master: false })).catch(() => {})
    }
    await refreshPermission()
  }, [refreshPermission, update])

  return {
    prefs,
    loaded,
    permissionGranted: permission === 'granted',
    permission,
    requestPermission,
    update,
  }
}
