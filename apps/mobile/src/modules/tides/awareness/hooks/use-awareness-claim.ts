import { useCallback } from 'react'
import { setQueryData } from '@tides/react-kit'
import { type Models } from '@tides/models'
import { authStore, useAuth } from '../../../../core/services/auth'
import { postAwarenessClaim } from '../awareness.api'
import { createClaimQueue, type ClaimOutcome, type ClaimQueue } from '../lib/claim-queue'
import { localDateString } from '../../lib/local-date'
import { awarenessViewKey } from './use-awareness-view'

export type ClaimAwareness = (
  key: string,
  verdict: Models.AwarenessClaimInput['verdict'],
) => Promise<ClaimOutcome>

const sessionQueues = new WeakMap<AbortSignal, ClaimQueue>()

const queueFor = (signal: AbortSignal): ClaimQueue => {
  const existing = sessionQueues.get(signal)
  if (existing) return existing
  const queue = createClaimQueue(signal)
  sessionQueues.set(signal, queue)
  return queue
}

export const useAwarenessClaim = (): ClaimAwareness => {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const signal = authStore.getSessionSignal()

  return useCallback(
    (key, verdict) => {
      const localDay = localDateString(new Date())
      if (userId === null) return Promise.resolve<ClaimOutcome>({ kind: 'failed' })
      return queueFor(signal).enqueue({
        send: () => postAwarenessClaim(localDay, { key, verdict }, signal),
        onApplied: (view) => setQueryData(awarenessViewKey(userId, localDay), view),
      })
    },
    [userId, signal],
  )
}
