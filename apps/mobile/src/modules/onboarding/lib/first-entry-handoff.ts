import { markNotifyInviteEligible } from '../../../core/services/prefs'
import { syncOutbox } from '../../../core/services/outbox'
import { authStore } from '../../../core/services/auth'
import { enqueueOnboardedPatch } from './onboarded-patch-outbox'
import { markOnboardedLocally } from './mark-onboarded-locally'

export const completeFirstOpen = (): void => {
  const { user, profileFresh } = authStore.getState()
  if (!user || !profileFresh || user.onboardedAt !== null) return
  void markNotifyInviteEligible(user.id).then(() => {
    enqueueOnboardedPatch()
    markOnboardedLocally()
    void syncOutbox()
  })
}
