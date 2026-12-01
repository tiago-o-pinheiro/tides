import { type Models } from '@tides/models'
import { apiClient, authStore, writeUserCache } from '../auth'
import { reconcileOnboardedAt } from '../auth/reconcile-onboarded-at'
import { markLegalNoticeAcknowledged } from '../prefs'
import { LEGAL_NOTICE_VERSION } from '../../constants/legal-notice'

export const recordTerms = async (
  decision: Models.RecordTermsInput['decision'],
): Promise<Models.User> => {
  const userId = authStore.getState().user?.id ?? null
  const updated = await apiClient.post<Models.User, Models.RecordTermsInput>('/me/terms', {
    decision,
    version: LEGAL_NOTICE_VERSION,
  })
  const { user } = authStore.getState()
  if (userId === null || user?.id !== userId) return updated
  const reconciled = reconcileOnboardedAt(user, updated)
  authStore.setAuthed(reconciled)
  writeUserCache(reconciled)
  await markLegalNoticeAcknowledged(userId, LEGAL_NOTICE_VERSION)
  return reconciled
}
