import { AWARENESS_CONSENT_VERSIONS } from '@tides/models'
import { authStore, writeUserCache } from '../../../../core/services/auth'
import { getActiveLanguage } from '../../../language'
import { postAwarenessConsent } from '../awareness.api'
import { invalidateAwarenessViews } from '../hooks/use-awareness-view'

export type AwarenessIntroDecision = 'granted' | 'shown'

export const recordAwarenessIntro = async (decision: AwarenessIntroDecision): Promise<void> => {
  const userId = authStore.getState().user?.id ?? null
  const locale = getActiveLanguage()
  await postAwarenessConsent({
    decision,
    locale,
    version: AWARENESS_CONSENT_VERSIONS[locale].version,
  })
  const { user } = authStore.getState()
  if (userId === null || user?.id !== userId) return
  const next = {
    ...user,
    awarenessIntroShown: true,
    ...(decision === 'granted' ? { awarenessConsent: 'granted' as const } : {}),
  }
  authStore.setAuthed(next)
  writeUserCache(next)
  if (decision === 'granted') invalidateAwarenessViews()
}
