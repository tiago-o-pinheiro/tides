import { clearNotifyPrefs } from './notify-prefs'
import { cancelAllScheduledNotifications } from './notify-scheduler'

export const clearNotifySession = async (): Promise<void> => {
  await clearNotifyPrefs().catch(() => {})
  await cancelAllScheduledNotifications().catch(() => {})
}
