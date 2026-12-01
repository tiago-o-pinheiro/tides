import { useCallback } from 'react'
import { AccessibilityInfo } from 'react-native'
import { type HazeApi } from '../../../../common/components'
import { useAppleHealth } from '../../../health'
import { type TranslateFn } from '../../../language'

type UseAppleHealthToggleArgs = {
  haze: HazeApi
  t: TranslateFn
}

export const useAppleHealthToggle = ({ haze, t }: UseAppleHealthToggleArgs) => {
  const { status, toggle } = useAppleHealth()

  const handleChange = useCallback(
    async (next: boolean) => {
      const outcome = await toggle(next)
      if (outcome === 'failed') {
        haze.show({
          message: t('settings.save.unmet.haze'),
          tone: 'unmet',
          dedupeKey: 'settings.apple-health.failed',
          durationMs: 3800,
          throttleMs: 4000,
        })
        return
      }
      if (outcome === 'denied') {
        AccessibilityInfo.announceForAccessibility(t('you.data.health.denied.row'))
        return
      }
      if (next && outcome !== 'on') return
      haze.show({
        message: t(next ? 'you.data.health.toast.on' : 'you.data.health.toast.off'),
        tone: 'acknowledged',
        dedupeKey: 'settings.apple-health',
        durationMs: 2600,
        throttleMs: 1500,
      })
    },
    [haze, t, toggle],
  )

  return { status, handleChange } as const
}
