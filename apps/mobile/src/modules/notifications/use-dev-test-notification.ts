import { useCallback } from 'react'
import * as Haptics from 'expo-haptics'
import { presentNotificationNowForDev } from './notify-presenter'
import type { TranslateFn } from '../language/use-translate'

export const useDevTestNotification = (
  t: TranslateFn,
): (() => void) | undefined => {
  const fire = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    void presentNotificationNowForDev(
      t('notify.moon-phase.full.title'),
      t('notify.moon-phase.full.body'),
      2,
    )
  }, [t])

  if (!__DEV__) return undefined
  return fire
}
