import { useCallback } from 'react'
import { Platform } from 'react-native'
import { type TranslationKey } from '@tides/translations'
import { type HazeApi } from '../../../../common/components'
import { type TranslateFn } from '../../../language'
import { resetAstrologyLayerData } from '../../you-edits/reset-astrology-layer-data'
import { astrologyEnabledOf, firstMissingBirthDetail } from '../../settings-list/lib'
import { authStore } from '../../../../core/services/auth'
import { recordAstrologyOffer } from '../../echoes/astrology-offer-card/astrology-offer-state'
import { patchMe } from '../../you-edits/patch-me'
import { requestPermissionIfNeeded, type UseNotifyPrefsResult } from '../../../notifications'
import { markNotifyChoiceMade } from '../../../../core/services/prefs/notify-invite'
import { markIosAiPermissionChoice } from '../../../../core/services/prefs/ios-ai-permission'


type ToggleablePrefKey = 'master' | 'moonPhase' | 'moonSign' | 'newInsight' | 'dailyReminder'

type UseSettingsTogglePrefsArgs = {
  notifications: UseNotifyPrefsResult
  haze: HazeApi
  t: TranslateFn
}

export const useSettingsTogglePrefs = ({
  notifications,
  haze,
  t,
}: UseSettingsTogglePrefsArgs) => {
  const handleToggleChange = useCallback(
    (prefKey: ToggleablePrefKey, next: boolean) => {
      void markNotifyChoiceMade()
      if (prefKey === 'master') {
        if (next) {
          void (async () => {
            const result = await requestPermissionIfNeeded()
            if (result !== 'granted') return
            await notifications.update((prev) => ({ ...prev, master: true }))
          })()
        } else {
          void notifications.update((prev) => ({ ...prev, master: false }))
        }
      } else {
        void notifications.update((prev) => ({ ...prev, [prefKey]: next }))
      }
    },
    [notifications],
  )

  const handleAiReflectionsChange = useCallback(
    async (next: boolean, toastOnKey: TranslationKey, toastOffKey: TranslationKey) => {
      try {
        const updated = await patchMe({ aiReflectionsEnabled: next })
        if (Platform.OS === 'ios') await markIosAiPermissionChoice(updated.id, next)
        haze.show({
          message: t(next ? toastOnKey : toastOffKey),
          tone: 'acknowledged',
          dedupeKey: 'settings.ai-reflections',
          durationMs: 2600,
          throttleMs: 1500,
        })
      } catch {
        haze.show({
          message: t('settings.save.unmet.haze'),
          tone: 'unmet',
          dedupeKey: 'settings.ai-reflections.failed',
          durationMs: 3800,
          throttleMs: 4000,
        })
      }
    },
    [haze, t],
  )

  const handleResurfacingChange = useCallback(
    async (next: boolean) => {
      try {
        await patchMe({ resurfacingEnabled: next })
      } catch {
        haze.show({
          message: t('settings.save.unmet.haze'),
          tone: 'unmet',
          dedupeKey: 'settings.resurfacing.failed',
          durationMs: 3800,
          throttleMs: 4000,
        })
      }
    },
    [haze, t],
  )

  const handleAstrologyLayerChange = useCallback(
    async (next: boolean) => {
      try {
        if (next && firstMissingBirthDetail(authStore.getState().user) !== null) return
        const saved = await patchMe({ astrologyEnabled: next })
        if (next && !astrologyEnabledOf(saved)) throw new Error('Incomplete birth bundle')
        resetAstrologyLayerData()
        void recordAstrologyOffer('shown').catch(() => {})
        if (next) haze.show({ message: t('settings.saved.haze'), tone: 'acknowledged', dedupeKey: 'settings.astrology-layer.saved' })
      } catch {
        haze.show({
          message: t('settings.save.unmet.haze'),
          tone: 'unmet',
          dedupeKey: 'settings.astrology-layer.failed',
          durationMs: 3800,
          throttleMs: 4000,
        })
      }
    },
    [haze, t],
  )

  return {
    handleToggleChange,
    handleAiReflectionsChange,
    handleResurfacingChange,
    handleAstrologyLayerChange,
  } as const
}
