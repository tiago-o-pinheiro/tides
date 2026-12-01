import Constants, { ExecutionEnvironment } from 'expo-constants'
import * as Notifications from 'expo-notifications'
import { APP_NAME } from '../../../core/constants/app.constants'

const isNotificationsRuntime = (): boolean =>
  Constants.executionEnvironment !== ExecutionEnvironment.StoreClient

export const DEFAULT_CHANNEL_ID = 'default'

const ensureDefaultChannel = async (
  notifications: typeof Notifications,
): Promise<void> => {
  try {
    await notifications.setNotificationChannelAsync(DEFAULT_CHANNEL_ID, {
      name: APP_NAME,
      importance: notifications.AndroidImportance.DEFAULT,
    })
  } catch {
  }
}

let _cachedNotifications: typeof Notifications | null = null
let _loadInFlight: Promise<typeof Notifications | null> | null = null

export const loadNotifications = async () => {
  if (!isNotificationsRuntime()) return null
  if (_cachedNotifications) return _cachedNotifications
  if (_loadInFlight) return _loadInFlight
  _loadInFlight = (async () => {
    try {
      await ensureDefaultChannel(Notifications)
      _cachedNotifications = Notifications
      return Notifications
    } finally {
      _loadInFlight = null
    }
  })()
  return _loadInFlight
}

export const preloadNotificationsRuntime = (): void => {
  if (!isNotificationsRuntime()) return
  if (_cachedNotifications || _loadInFlight) return
  void loadNotifications()
}

export type PermissionAskResult = 'granted' | 'denied' | 'blocked'

export const requestPermissionIfNeeded = async (): Promise<PermissionAskResult> => {
  const Notifications = await loadNotifications()
  if (!Notifications) return 'blocked'
  const current = await Notifications.getPermissionsAsync()
  if (current.granted) return 'granted'
  if (!current.canAskAgain) return 'blocked'
  const next = await Notifications.requestPermissionsAsync()
  return next.granted ? 'granted' : 'denied'
}

export const hasNotificationPermission = async (): Promise<boolean> => {
  const Notifications = await loadNotifications()
  if (!Notifications) return false
  const current = await Notifications.getPermissionsAsync()
  return current.granted
}

export type NotificationPermissionSnapshot = { granted: boolean; canAskAgain: boolean }

export const getPermissionState = async (): Promise<NotificationPermissionSnapshot | null> => {
  const Notifications = await loadNotifications()
  if (!Notifications) return null
  try {
    const current = await Notifications.getPermissionsAsync()
    return { granted: current.granted, canAskAgain: current.canAskAgain }
  } catch {
    return null
  }
}
