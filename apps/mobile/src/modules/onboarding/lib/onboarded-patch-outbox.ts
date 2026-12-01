import { authStore } from '../../../core/services/auth'
import { ONBOARDING_COMPLETION_OUTBOX_ID, outboxStore } from '../../../core/services/outbox'

export const enqueueOnboardedPatch = (): void => {
  const { user } = authStore.getState()
  if (!user || user.onboardedAt !== null) return
  const existing = outboxStore.all().find((item) => item.id === ONBOARDING_COMPLETION_OUTBOX_ID)
  if (existing?.userId === user.id) return
  if (existing) outboxStore.dequeue(ONBOARDING_COMPLETION_OUTBOX_ID)
  outboxStore.enqueue({
    id: ONBOARDING_COMPLETION_OUTBOX_ID,
    userId: user.id,
    kind: 'profile-patch',
    payload: { onboardedAt: true },
    createdAt: new Date().toISOString(),
  })
}
