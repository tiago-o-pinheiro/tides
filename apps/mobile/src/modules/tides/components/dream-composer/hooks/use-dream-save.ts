import { useRef, useState } from 'react'
import { isHttpError } from '@tides/http-client'
import { type Models } from '@tides/models'
import { apiClient, authStore, useAuth } from '../../../../../core/services/auth'
import { nextOutboxId, outboxStore, type OutboxItem } from '../../../../../core/services/outbox'
import { dreamOnDay, isPendingDreamId, keepDream, rememberDreams } from '../../../hooks/dream-list-cache'
import { getLocalDayRange, localDayKeyOf, type LocalDayRange } from '../../../hooks/use-local-day-range'

export type DreamCommit = {
  moodSlot: number
  descriptor: string
  text: string
}

type UseDreamSaveArgs = {
  readOnly?: boolean
  existing: Models.DreamEntry | null
  onSaved: (dream: Models.DreamEntry) => void
  onError: () => void
}

type QueuedDream = Extract<OutboxItem, { kind: 'dream-create' }>

type SaveStamp = {
  capturedAt: string
  params: LocalDayRange
}

const findQueuedDream = (pendingId: string): QueuedDream | undefined =>
  outboxStore
    .all()
    .find(
      (item): item is QueuedDream => item.kind === 'dream-create' && item.clientDreamId === pendingId,
    )

const isNetworkFailure = (error: unknown): boolean =>
  isHttpError(error) &&
  (error.code === 'NETWORK_ERROR' || error.code === 'TIMEOUT' || error.status === 0)

const reconciledDreamFor = (existing: Models.DreamEntry): Models.DreamEntry | null => {
  const kept = dreamOnDay(existing.localDayKey)
  return kept && !isPendingDreamId(kept.id) ? kept : null
}

const loadDreamOn = async (dayKey: string, session: AbortSignal): Promise<Models.DreamEntry | null> => {
  const dreams = await apiClient.get<Models.DreamEntry[]>('/dreams', { params: { from: dayKey, to: dayKey } })
  if (session.aborted) return null
  rememberDreams(dreams)
  return dreamOnDay(dayKey)
}

export const useDreamSave = ({ existing, onSaved, onError, readOnly = false }: UseDreamSaveArgs) => {
  const { user } = useAuth()
  const [isPending, setIsPending] = useState(false)
  const [loadedAfterConflict, setLoadedAfterConflict] = useState<Models.DreamEntry | null>(null)
  const inFlight = useRef(false)
  const stamp = useRef<SaveStamp | null>(null)
  const target = loadedAfterConflict ?? existing

  const queueOffline = (input: Models.CreateDreamEntryInput, params: LocalDayRange): Models.DreamEntry | null => {
    const userId = user?.id
    if (!userId) return null
    const clientDreamId = nextOutboxId('pending')
    outboxStore.enqueue({
      id: nextOutboxId('outbox'),
      userId,
      kind: 'dream-create',
      clientDreamId,
      payload: input,
      params,
      createdAt: new Date().toISOString(),
    })
    const queued: Models.DreamEntry = {
      id: clientDreamId,
      userId,
      localDayKey: localDayKeyOf(params),
      ...input,
      createdAt: input.capturedAt,
      updatedAt: input.capturedAt,
    }
    keepDream(queued)
    return queued
  }

  const editQueued = (queued: QueuedDream, change: DreamCommit, kept: Models.DreamEntry): Models.DreamEntry => {
    outboxStore.updateById(queued.id, { payload: { ...queued.payload, ...change } })
    const edited = { ...kept, ...change, updatedAt: new Date().toISOString() }
    keepDream(edited)
    return edited
  }

  const finish = (dream: Models.DreamEntry): void => {
    stamp.current = null
    onSaved(dream)
  }

  const resolveConflict = async (change: DreamCommit, params: LocalDayRange, session: AbortSignal): Promise<void> => {
    try {
      const loaded = await loadDreamOn(localDayKeyOf(params), session)
      if (session.aborted) return
      if (loaded !== null && loaded.text === change.text && loaded.moodSlot === change.moodSlot) {
        finish(loaded)
        return
      }
      setLoadedAfterConflict(loaded)
    } catch {
      if (session.aborted) return
      setLoadedAfterConflict(null)
    }
    onError()
  }

  const commit = async (change: DreamCommit): Promise<void> => {
    const session = authStore.getSessionSignal()
    if (readOnly || session.aborted || inFlight.current) return
    if (target && isPendingDreamId(target.id)) {
      const queued = findQueuedDream(target.id)
      if (queued) {
        finish(editQueued(queued, change, target))
        return
      }
    }

    const server = target && isPendingDreamId(target.id) ? reconciledDreamFor(target) : target
    stamp.current ??= { capturedAt: new Date().toISOString(), params: getLocalDayRange() }
    const { capturedAt, params } = stamp.current
    inFlight.current = true
    setIsPending(true)
    try {
      const saved = server
        ? await apiClient.patch<Models.DreamEntry, Models.UpdateDreamEntryInput>(
            `/dreams/${server.id}`,
            change,
            { params },
          )
        : await apiClient.post<Models.DreamEntry, Models.CreateDreamEntryInput>(
            '/dreams',
            { ...change, capturedAt },
            { params },
          )
      if (session.aborted) return
      keepDream(saved)
      finish(saved)
    } catch (error) {
      if (session.aborted) return
      if (isHttpError(error) && error.code === 'DREAM_ALREADY_EXISTS') {
        await resolveConflict(change, params, session)
        return
      }
      const queued = !server && isNetworkFailure(error) ? queueOffline({ ...change, capturedAt }, params) : null
      if (queued !== null) finish(queued)
      else onError()
    } finally {
      inFlight.current = false
      setIsPending(false)
    }
  }

  return { commit, isPending, target } as const
}
