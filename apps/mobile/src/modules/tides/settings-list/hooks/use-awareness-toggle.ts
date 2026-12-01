import { useCallback } from 'react'
import { AWARENESS_CONSENT_VERSIONS, type Models } from '@tides/models'
import { authStore } from '../../../../core/services/auth'
import { type HazeApi } from '../../../../common/components'
import { getActiveLanguage, type TranslateFn } from '../../../language'
import { postAwarenessConsent } from '../../awareness/awareness.api'
import { invalidateAwarenessViews } from '../../awareness/hooks/use-awareness-view'

type UseAwarenessToggleArgs = {
  haze: HazeApi
  t: TranslateFn
}

const writeAwarenessConsent = (awarenessConsent: Models.AwarenessConsentStanding | undefined): void => {
  const { user } = authStore.getState()
  if (user === null) return
  const next = { ...user }
  if (awarenessConsent === undefined) delete next.awarenessConsent
  else next.awarenessConsent = awarenessConsent
  authStore.setAuthed(next)
}

export const useAwarenessToggle = ({ haze, t }: UseAwarenessToggleArgs) => {
  const announceAwarenessOn = useCallback(() => {
    haze.show({
      message: t('you.data.awareness.toast.on'),
      tone: 'acknowledged',
      dedupeKey: 'settings.awareness',
      durationMs: 2600,
      throttleMs: 1500,
    })
  }, [haze, t])

  const handleAwarenessChange = useCallback(
    async (_next: false) => {
      const previous = authStore.getState().user?.awarenessConsent
      writeAwarenessConsent('withdrawn')
      try {
        const locale = getActiveLanguage()
        await postAwarenessConsent({
          decision: 'withdrawn',
          locale,
          version: AWARENESS_CONSENT_VERSIONS[locale].version,
        })
        invalidateAwarenessViews()
        haze.show({
          message: t('you.data.awareness.toast.off'),
          tone: 'acknowledged',
          dedupeKey: 'settings.awareness',
          durationMs: 2600,
          throttleMs: 1500,
        })
      } catch {
        writeAwarenessConsent(previous)
        haze.show({
          message: t('settings.save.unmet.haze'),
          tone: 'unmet',
          dedupeKey: 'settings.awareness.failed',
          durationMs: 3800,
          throttleMs: 4000,
        })
      }
    },
    [haze, t],
  )

  return { handleAwarenessChange, announceAwarenessOn } as const
}
