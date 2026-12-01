import { type TranslationKey } from '@tides/translations'
import { type NotificationPermissionStatus } from './use-notify-prefs'

export type NotifyToggleUiState = {
  blocked: boolean
  stateNote: TranslationKey | null
}

export const deriveNotifyToggleState = (
  wish: boolean,
  permission: NotificationPermissionStatus,
  loaded: boolean,
): NotifyToggleUiState => {
  if (!loaded || !wish || permission === 'granted' || permission === 'unknown') {
    return { blocked: false, stateNote: null }
  }
  if (permission === 'askable') {
    return { blocked: true, stateNote: 'you.notifications.state.pending' }
  }
  return { blocked: true, stateNote: 'you.notifications.state.blocked' }
}
