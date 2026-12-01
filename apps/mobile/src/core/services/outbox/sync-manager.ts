import { isHttpError } from '@tides/http-client'
import { Models } from '@tides/models'
import { invalidateQueries, setQueryData } from '@tides/react-kit'
import { apiClient, authStore, writeUserCache } from '../auth'
import { reconcileOnboardedAt } from '../auth/reconcile-onboarded-at'
import { keepDreamWordsAside, keepWordsAside } from '../cache'
import { withOutboundCoords } from '../outbound-coords'
import { forgetJourneyEntry, replaceJourneyEntry } from '../../../modules/tides/hooks/journey-list-cache'
import { writeTodayEntryCache } from '../../../modules/tides/hooks/use-today-entry-cache'
import { forgetPendingDream, keepDream } from '../../../modules/tides/hooks/dream-list-cache'
import { signalInsightReconcile } from '../../../modules/tides/hooks/insight-reconcile-signal'
import { markReadingRequested } from '../../../modules/tides/hooks/reading-wait-clock'
import { bringsFirstWords, forgetWordlessReading } from '../../../modules/tides/hooks/first-words-reading'
import { signalWeeklyReflectionMayBeDue } from '../../../modules/tides/hooks/weekly-reflection-signal'
import { recordMomentToHealth } from '../../../modules/health'
import { localDayKeyOf } from '../../../modules/tides/hooks/use-local-day-range'
import { questionsStateKey } from '../../../modules/tides/hooks/questions-state-key'
import { isSameSave, wordsBeyondSaved } from '../../../modules/tides/lib/same-day-join'
import { invalidateEchoesReads } from '../../../modules/tides/echoes/hooks/echoes-query-keys'
import { invalidateResumedThread } from '../../../modules/tides/lib/resuming-thread'
import {
  ONBOARDING_COMPLETION_OUTBOX_ID,
  outboxStore,
  type LandedMoodCreate,
  type OutboxItem,
} from './outbox-store'

type MoodCreateItem = Extract<OutboxItem, { kind: 'mood-create' }>
type LandedMoodCreateItem = MoodCreateItem & { landed: LandedMoodCreate }

const isNetworkFailure = (error: unknown): boolean =>
  isHttpError(error) &&
  (error.code === 'NETWORK_ERROR' || error.code === 'TIMEOUT' || error.status === 0)

const PERMANENTLY_REFUSED_CODES: readonly string[] = ['QUESTIONS_CONSENT_MISSING']

const isPermanentRefusal = (error: unknown): boolean =>
  isHttpError(error) && PERMANENTLY_REFUSED_CODES.includes(error.code)

const isTransientFailure = (error: unknown): boolean =>
  !isPermanentRefusal(error) &&
  (isNetworkFailure(error) ||
    (isHttpError(error) &&
      (error.status === 401 || error.status === 403 || error.status >= 500)))

const isTodayAlreadyExists = (error: unknown): boolean =>
  isHttpError(error) && error.code === 'TODAY_ALREADY_EXISTS'

const isDreamAlreadyExists = (error: unknown): boolean =>
  isHttpError(error) && error.code === 'DREAM_ALREADY_EXISTS'

const isPastEntryLocked = (error: unknown): boolean =>
  isHttpError(error) && error.code === 'PAST_ENTRY_LOCKED'

const isStaleSession = (userId: string): boolean => authStore.getState().user?.id !== userId

const reconcileMoodCreateRow = (
  created: Models.MoodEntry,
  rangeFrom: string,
  pendingId: string,
): void => {
  invalidateEchoesReads(created.userId)
  replaceJourneyEntry(pendingId, created)
  invalidateQueries(['mood-entries'])
  setQueryData(['mood-entries', 'today', rangeFrom], created)
  writeTodayEntryCache(rangeFrom, created)
  markReadingRequested(created.id)
  signalInsightReconcile(created.id)
  signalWeeklyReflectionMayBeDue()
}

type DayEntryLookup = { kind: 'found'; entry: Models.MoodEntry | null } | { kind: 'unreachable' }

const lookUpDayEntry = async (item: Extract<OutboxItem, { kind: 'mood-create' }>): Promise<DayEntryLookup> => {
  try {
    const entry = await apiClient.get<Models.MoodEntry | null>('/mood-entries/today', { params: item.params })
    return { kind: 'found', entry: entry ?? null }
  } catch (error) {
    return isTransientFailure(error) ? { kind: 'unreachable' } : { kind: 'found', entry: null }
  }
}

const settleLandedMoodCreate = (
  item: Extract<OutboxItem, { kind: 'mood-create' }>,
  landed: Models.MoodEntry,
): 'continue' => {
  outboxStore.dequeue(item.id)
  if (isStaleSession(item.userId)) return 'continue'
  if (item.payload.resumesThreadId) {
    invalidateResumedThread(item.userId, item.payload.resumesThreadId, item.resumedThreadSourceEntryId)
  }
  reconcileMoodCreateRow(landed, item.params.from, item.clientEntryId)
  if (item.payload.moodSlot != null) void recordMomentToHealth(landed)
  return 'continue'
}

const keepItemWordsAside = async (item: MoodCreateItem, words: string): Promise<boolean> => {
  if (words.trim().length === 0) return true
  return keepWordsAside({
    id: item.id,
    userId: item.userId,
    from: item.params.from,
    to: item.params.to,
    note: words,
    moment: {
      intensity: item.payload.intensity,
      descriptor: item.payload.descriptor,
      ...(item.payload.moodSlot != null ? { moodSlot: item.payload.moodSlot } : {}),
    },
  })
}

const letUnsavedMoodCreateGo = (item: MoodCreateItem): 'continue' => {
  if (!isStaleSession(item.userId)) forgetJourneyEntry(item.clientEntryId)
  invalidateQueries(['mood-entries'])
  outboxStore.dequeue(item.id)
  return 'continue'
}

const setAsideMoodCreate = async (sentItem: MoodCreateItem): Promise<'continue' | 'stop'> => {
  const item = queuedMoodCreate(sentItem.id) ?? sentItem
  const day = await lookUpDayEntry(item)
  if (day.kind === 'unreachable') return 'stop'
  if (day.entry && isSameSave(day.entry, item.payload)) return settleLandedMoodCreate(item, day.entry)
  if (!(await keepItemWordsAside(item, item.payload.reflection))) return 'stop'
  return letUnsavedMoodCreateGo(item)
}

const setAsideRefusedUpdate = async (item: LandedMoodCreateItem): Promise<'continue' | 'stop'> => {
  const unsentWords = wordsBeyondSaved(item.landed.reflection, item.payload.reflection)
  if (!(await keepItemWordsAside(item, unsentWords))) return 'stop'
  return settleLandedMoodCreate(item, item.landed)
}

const queuedMoodCreate = (id: string): MoodCreateItem | undefined =>
  outboxStore.all().find((queued): queued is MoodCreateItem => queued.id === id && queued.kind === 'mood-create')

const isLanded = (item: MoodCreateItem | undefined): item is LandedMoodCreateItem => item?.landed !== undefined

const sameMoment = (sent: Models.CreateMoodEntryInput, queued: Models.CreateMoodEntryInput): boolean =>
  sent.reflection === queued.reflection &&
  sent.intensity === queued.intensity &&
  sent.descriptor === queued.descriptor &&
  sent.moodSlot === queued.moodSlot

const momentOf = (payload: Models.CreateMoodEntryInput): Models.UpdateMoodEntryInput => ({
  intensity: payload.intensity,
  ...(payload.moodSlot != null ? { moodSlot: payload.moodSlot } : {}),
  descriptor: payload.descriptor,
  reflection: payload.reflection,
})

const sendMoodCreate = (item: MoodCreateItem): Promise<Models.MoodEntry> =>
  isLanded(item)
    ? apiClient.patch<Models.MoodEntry, Models.UpdateMoodEntryInput>(
        `/mood-entries/${encodeURIComponent(item.landed.id)}`,
        momentOf(item.payload),
        { params: item.params },
      )
    : apiClient.post<Models.MoodEntry, Models.CreateMoodEntryInput>(
        '/mood-entries',
        withOutboundCoords(item.payload),
        { params: item.params },
      )

const replayMoodCreate = async (item: MoodCreateItem): Promise<'continue' | 'stop'> => {
  const saved = await sendMoodCreate(item)
  if (isStaleSession(item.userId)) {
    outboxStore.dequeue(item.id)
    if (__DEV__) {
      console.warn('[tides] outbox: discarding late reply for a session that ended', item.kind)
    }
    return 'continue'
  }
  if (isLanded(item) && bringsFirstWords(item.landed.reflection, saved.reflection)) forgetWordlessReading(saved.id)
  if (!isLanded(item) && item.payload.resumesThreadId) {
    invalidateResumedThread(item.userId, item.payload.resumesThreadId, item.resumedThreadSourceEntryId)
  }
  const queued = queuedMoodCreate(item.id)
  if (queued && !sameMoment(item.payload, queued.payload)) {
    outboxStore.updateById(item.id, { landed: saved })
    const unsent = queuedMoodCreate(item.id)
    return unsent ? replayMoodCreate(unsent) : 'continue'
  }
  outboxStore.dequeue(item.id)
  reconcileMoodCreateRow(saved, item.params.from, item.clientEntryId)
  if (item.payload.moodSlot != null) void recordMomentToHealth(saved)
  return 'continue'
}

const setAsideDreamCreate = async (item: Extract<OutboxItem, { kind: 'dream-create' }>): Promise<'continue' | 'stop'> => {
  let existing: Models.DreamEntry | undefined
  try {
    const dayKey = localDayKeyOf(item.params)
    const dreams = await apiClient.get<Models.DreamEntry[]>('/dreams', { params: { from: dayKey, to: dayKey } })
    if (isStaleSession(item.userId)) return 'stop'
    existing = dreams.find((dream) => dream.localDayKey === dayKey)
  } catch {
    return 'stop'
  }
  if (!existing) return 'stop'
  while (true) {
    const queued = outboxStore.all().find((row) => row.id === item.id && row.kind === 'dream-create')
    if (!queued || queued.kind !== 'dream-create') return 'continue'
    const identical = existing.text === queued.payload.text && existing.moodSlot === queued.payload.moodSlot && existing.descriptor === queued.payload.descriptor
    if (!identical && !(await keepDreamWordsAside({
      id: queued.id,
      userId: queued.userId,
      dayKey: localDayKeyOf(queued.params),
      note: queued.payload.text,
    }))) return 'stop'
    if (isStaleSession(item.userId)) return 'stop'
    const latest = outboxStore.all().find((row) => row.id === queued.id)
    if (!latest || latest.kind !== 'dream-create') return 'continue'
    if (latest.payload.text === queued.payload.text && latest.payload.moodSlot === queued.payload.moodSlot && latest.payload.descriptor === queued.payload.descriptor) break
  }
  forgetPendingDream(item.clientDreamId)
  keepDream(existing)
  invalidateQueries(['dreams'])
  outboxStore.dequeue(item.id)
  return 'continue'
}

const reconcileProfilePatch = (updated: Models.User): void => {
  const reconciled = reconcileOnboardedAt(authStore.getState().user, updated)
  authStore.setAuthed(reconciled)
  writeUserCache(reconciled)
}

let draining = false

const replayItem = async (item: OutboxItem): Promise<'continue' | 'stop'> => {
  try {
    if (item.kind === 'mood-create') return await replayMoodCreate(item)
    if (item.kind === 'dream-create') {
      const created = await apiClient.post<Models.DreamEntry, Models.CreateDreamEntryInput>(
        '/dreams',
        item.payload,
        { params: item.params },
      )
      outboxStore.dequeue(item.id)
      if (isStaleSession(item.userId)) {
        if (__DEV__) {
          console.warn('[tides] outbox: discarding late reply for a session that ended', item.kind)
        }
        return 'continue'
      }
      forgetPendingDream(item.clientDreamId)
      keepDream(created)
      return 'continue'
    }
    if (item.kind === 'questions-response') {
      const state = await apiClient.post<
        Models.QuestionsState,
        Models.RecordQuestionResponseInput
      >('/questions/responses', item.payload)
      outboxStore.dequeue(item.id)
      if (isStaleSession(item.userId)) {
        if (__DEV__) {
          console.warn('[tides] outbox: discarding late reply for a session that ended', item.kind)
        }
        return 'continue'
      }
      setQueryData(questionsStateKey(item.userId), state)
      return 'continue'
    }
    const updated = await apiClient.patch<Models.User>('/me', withOutboundCoords(item.payload))
    outboxStore.dequeue(item.id)
    if (isStaleSession(item.userId)) {
      if (__DEV__) {
        console.warn('[tides] outbox: discarding late reply for a session that ended', item.kind)
      }
      return 'continue'
    }
    reconcileProfilePatch(updated)
    return 'continue'
  } catch (error) {
    if (item.kind === 'profile-patch' && item.id === ONBOARDING_COMPLETION_OUTBOX_ID) {
      return 'continue'
    }
    const landed = item.kind === 'mood-create' ? queuedMoodCreate(item.id) : undefined
    if (isLanded(landed)) {
      if (isTransientFailure(error) && !isPastEntryLocked(error)) return 'stop'
      return setAsideRefusedUpdate(landed)
    }
    if (isTransientFailure(error)) return 'stop'
    if (item.kind === 'dream-create' && isDreamAlreadyExists(error)) {
      return setAsideDreamCreate(item)
    }
    if (item.kind === 'mood-create' && isTodayAlreadyExists(error)) {
      return setAsideMoodCreate(item)
    }
    if (__DEV__) {
      console.warn('[tides] outbox: dropping permanently-failed item', item.kind, error)
    }
    outboxStore.dequeue(item.id)
    return 'continue'
  }
}

const drain = async (): Promise<void> => {
  for (const item of outboxStore.all()) {
    if (!outboxStore.all().includes(item)) continue
    const currentUserId = authStore.getState().user?.id
    if (!currentUserId) return
    if (item.userId !== currentUserId) {
      if (__DEV__) {
        console.warn('[tides] outbox: dropping cross-account item', item.kind)
      }
      outboxStore.dequeue(item.id)
      continue
    }
    const outcome = await replayItem(item)
    if (outcome === 'stop') return
  }
}

export const syncOutbox = async (): Promise<void> => {
  if (draining) return
  if (outboxStore.isEmpty()) return
  draining = true
  try {
    await drain()
  } finally {
    draining = false
  }
}
