import { isHttpError } from '@tides/http-client'
import { Models } from '@tides/models'
import { apiClient, authStore, writeUserCache } from '../auth'
import { reconcileOnboardedAt } from '../auth/reconcile-onboarded-at'
import { withOutboundCoords } from '../outbound-coords'
import { nextOutboxId, outboxStore, type ProfilePatchBody } from './outbox-store'

export type PatchMeOutcome =
  | { status: 'ok'; user: Models.User }
  | { status: 'queued' }
  | { status: 'failed'; error: unknown }

const isNetworkFailure = (error: unknown): boolean =>
  isHttpError(error) &&
  (error.code === 'NETWORK_ERROR' || error.code === 'TIMEOUT' || error.status === 0)

const applyBodyLocally = (body: ProfilePatchBody): void => {
  const { user } = authStore.getState()
  if (!user) return
  const { onboardedAt, ...dataFields } = body
  const merged: Models.User = {
    ...user,
    ...dataFields,
    ...(onboardedAt === true ? { onboardedAt: new Date().toISOString() } : {}),
  }
  authStore.setAuthed(merged)
  writeUserCache(merged)
}

export const patchMeOptimistic = async (
  body: ProfilePatchBody,
): Promise<PatchMeOutcome> => {
  try {
    const updated = await apiClient.patch<Models.User>('/me', withOutboundCoords(body))
    const reconciled = reconcileOnboardedAt(authStore.getState().user, updated)
    authStore.setAuthed(reconciled)
    writeUserCache(reconciled)
    return { status: 'ok', user: reconciled }
  } catch (error) {
    if (isNetworkFailure(error)) {
      const userId = authStore.getState().user?.id
      if (userId) {
        outboxStore.enqueue({
          id: nextOutboxId('outbox'),
          userId,
          kind: 'profile-patch',
          payload: withOutboundCoords(body),
          createdAt: new Date().toISOString(),
        })
        applyBodyLocally(withOutboundCoords(body))
      }
      return { status: 'queued' }
    }
    return { status: 'failed', error }
  }
}
