import { useRef, useState } from 'react'
import { getSky } from '@tides/astro'
import { Models, REFLECTION_MAX_LENGTH } from '@tides/models'
import { invalidateQueries, setQueryData, useMutation } from '@tides/react-kit'
import { apiClient, useAuth } from '../../../../../core/services/auth'
import { recordMomentToHealth } from '../../../../health'
import { withOutboundCoords } from '../../../../../core/services/outbound-coords'
import { cancelTodayDailyReminder } from '../../../../notifications'
import {
  nextOutboxId,
  outboxStore,
  type OutboxItem,
} from '../../../../../core/services/outbox'
import {
  prependJourneyEntry,
  replaceJourneyEntry,
} from '../../../hooks/journey-list-cache'
import { getLocalDayRange } from '../../../hooks/use-local-day-range'
import { writeTodayEntryCache, writeTodayPlaceCache } from '../../../hooks/use-today-entry-cache'
import { signalWeeklyReflectionMayBeDue } from '../../../hooks/weekly-reflection-signal'
import { refreshReadingOnFirstWords } from '../../../hooks/first-words-reading'
import { markReadingRequested } from '../../../hooks/reading-wait-clock'
import { useUpdateEntry } from '../../../hooks/use-update-entry'
import { followSessionFix, type SessionFix } from '../../../hooks/follow-session-fix'
import {
  anchorSessionFix,
  anchorSessionLabel,
  settleAnchorPlace,
  settleAnchorSession,
  ANCHOR_SETTLE_GRACE_MS,
} from '../../../lib/anchor-session'
import type { WeatherAnchor } from '../../../lib/live-coords'
import { writtenWhereOf, type WrittenWhere } from '../../../lib/written-where'
import { invalidateEchoesReads } from '../../../echoes/hooks/echoes-query-keys'
import { invalidateResumedThread, type ResumingThread } from '../../../lib/resuming-thread'
import { isSameSave, type SaveAttempt } from '../../../lib/same-day-join'
import { setAsideEditedPage, type SetAsideOutcome } from '../../../lib/stranded-pages'
import { isNetworkFailure, isPastEntryLocked, isTodayAlreadyExists } from '../lib/save-failure'
import { fetchTodayEntry, findQueuedCreate, isPendingId, resolveReconciledEntry } from '../lib/today-save-target'

type UseEntryFlowSaveArgs = {
  existing: Models.MoodEntry | null
  carried?: readonly string[] | undefined
  resuming?: ResumingThread | null | undefined
  onSave: (entry: Models.MoodEntry | null) => void
  onSameDay: (entry: Models.MoodEntry) => void
  onSetAside?: ((outcome: Exclude<SetAsideOutcome, 'not-stored'>) => void) | undefined
  onError?: (() => void) | undefined
  onSafetyConcern?: (() => void) | undefined
}

type CommitArgs = {
  intensity: number
  moodWord: string
  moodSlot: number | undefined
  note: string
}

const deviceTimeZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone

const resolveMoonPhase = (): Models.MoonPhaseSnapshot | null => {
  const sky = getSky(new Date())
  return sky.degraded === true ? null : sky.moonPhase
}

export const useEntryFlowSave = ({
  existing,
  carried,
  resuming: attachedThread,
  onSave,
  onSameDay,
  onSetAside,
  onError,
  onSafetyConcern,
}: UseEntryFlowSaveArgs) => {
  const { user } = useAuth()
  const resumingRef = useRef(attachedThread)
  resumingRef.current = attachedThread
  const [showError, setShowError] = useState(false)
  const [findingToday, setFindingToday] = useState(false)
  const [committing, setCommitting] = useState(false)

  const createEntry = useMutation<Models.CreateMoodEntryInput, Models.MoodEntry>({
    mutationFn: (input) =>
      apiClient.post<Models.MoodEntry, Models.CreateMoodEntryInput>(
        '/mood-entries',
        withOutboundCoords(input),
        { params: { ...getLocalDayRange(), withCaptureHour: true } },
      ),
    onSuccess: (created) => {
      invalidateQueries(['mood-entries'])
      setQueryData(['mood-entries', 'today', getLocalDayRange().from], created)
      prependJourneyEntry(created)
      signalWeeklyReflectionMayBeDue()
    },
  })

  const updateEntry = useUpdateEntry()

  const isPending = committing || createEntry.isPending || updateEntry.isPending || findingToday

  const buildOptimisticEntry = (
    input: Models.CreateMoodEntryInput,
    clientEntryId: string,
  ): Models.MoodEntry => ({
    id: clientEntryId,
    userId: user?.id ?? '',
    intensity: input.intensity,
    moodSlot: input.moodSlot ?? null,
    descriptor: input.descriptor,
    reflection: input.reflection,
    capturedAt: input.capturedAt,
    weather: null,
    moonPhase: input.moonPhase,
    ...(input.lightBucket !== undefined ? { lightBucket: input.lightBucket } : {}),
    ...(input.placeLabel !== undefined ? { placeLabel: input.placeLabel } : {}),
    createdAt: input.capturedAt,
    updatedAt: input.capturedAt,
  })

  const seedOptimisticToday = (entry: Models.MoodEntry): void => {
    const range = getLocalDayRange()
    setQueryData(['mood-entries', 'today', range.from], entry)
    writeTodayEntryCache(range.from, entry)
  }

  const queueOfflineCreate = (
    input: Models.CreateMoodEntryInput,
    resuming: ResumingThread | null | undefined,
  ): { outboxId: string; optimistic: Models.MoodEntry } | null => {
    const userId = user?.id
    if (!userId) return null
    const clientEntryId = nextOutboxId('pending')
    const item: OutboxItem = {
      id: nextOutboxId('outbox'),
      userId,
      kind: 'mood-create',
      clientEntryId,
      payload: input,
      ...(input.resumesThreadId && resuming?.sourceEntryId ? { resumedThreadSourceEntryId: resuming.sourceEntryId } : {}),
      params: getLocalDayRange(),
      createdAt: new Date().toISOString(),
    }
    outboxStore.enqueue(item)
    const optimistic = buildOptimisticEntry(input, clientEntryId)
    seedOptimisticToday(optimistic)
    prependJourneyEntry(optimistic)
    return { outboxId: item.id, optimistic }
  }

  const editQueuedCreate = (
    queued: Extract<OutboxItem, { kind: 'mood-create' }>,
    next: Pick<Models.MoodEntry, 'intensity' | 'moodSlot' | 'descriptor' | 'reflection'>,
  ): Models.MoodEntry => {
    const nextPayload: Models.CreateMoodEntryInput = {
      ...queued.payload,
      intensity: next.intensity,
      ...(next.moodSlot != null ? { moodSlot: next.moodSlot } : {}),
      descriptor: next.descriptor,
      reflection: next.reflection,
    }
    outboxStore.updateById(queued.id, { payload: nextPayload })
    const editedOptimistic = buildOptimisticEntry(nextPayload, queued.clientEntryId)
    seedOptimisticToday(editedOptimistic)
    replaceJourneyEntry(queued.clientEntryId, editedOptimistic)
    return editedOptimistic
  }

  const recordPlace = (): void => {
    const userId = user?.id
    if (!userId) return
    const rangeFrom = getLocalDayRange().from
    void anchorSessionLabel()
      .then((place) => {
        if (!place) return
        writeTodayPlaceCache(rangeFrom, userId, place)
      })
      .catch(() => {})
  }

  const finishLandedSave = (today: Models.MoodEntry, attempt: SaveAttempt): void => {
    invalidateEchoesReads(today.userId)
    signalWeeklyReflectionMayBeDue()
    void cancelTodayDailyReminder()
    if (attempt.moodSlot !== undefined) void recordMomentToHealth(today)
    if (today.safetyFlag === true) onSafetyConcern?.()
    onSave(today)
  }

  const meetTodaysEntry = async (
    attempt: SaveAttempt,
    resuming: ResumingThread | null | undefined,
    savedAtMs: number,
  ): Promise<void> => {
    invalidateQueries(['mood-entries'])
    setFindingToday(true)
    const today = await fetchTodayEntry()
    setFindingToday(false)
    if (!today) {
      setShowError(true)
      onError?.()
      return
    }
    if (isSameSave(today, attempt)) {
      if (resuming && user) invalidateResumedThread(user.id, resuming.threadId, resuming.sourceEntryId)
      markReadingRequested(today.id, savedAtMs)
      finishLandedSave(today, attempt)
      return
    }
    onSameDay(today)
  }

  const setAside = async (target: Models.MoodEntry, attempt: SaveAttempt): Promise<boolean> => {
    const outcome = await setAsideEditedPage({
      entry: target,
      note: attempt.reflection,
      moment: {
        intensity: attempt.intensity,
        descriptor: attempt.descriptor,
        ...(attempt.moodSlot !== undefined ? { moodSlot: attempt.moodSlot } : {}),
      },
      carried,
    })
    if (outcome === 'not-stored') return false
    onSetAside?.(outcome)
    return true
  }

  const saveOnce = async ({ intensity, moodWord, moodSlot, note }: CommitArgs) => {
    const resuming = resumingRef.current
    const intensity1to5 = (intensity + 1) as Models.MoodIntensity
    const moodSlotPatch = moodSlot !== undefined ? { moodSlot } : {}

    if (existing && isPendingId(existing.id)) {
      const queued = findQueuedCreate(existing.id)
      if (queued) {
        const edited = editQueuedCreate(queued, {
          intensity: intensity1to5,
          moodSlot: moodSlot ?? null,
          descriptor: moodWord,
          reflection: note,
        })
        onSave(edited)
        return
      }
    }

    const target =
      existing && isPendingId(existing.id) ? resolveReconciledEntry(user?.id ?? null) : existing

    const savedAt = new Date()
    const capturedAt = savedAt.toISOString()
    let liveCoords: WeatherAnchor | null = null
    let writtenWhere: WrittenWhere = {}
    let sessionFix: SessionFix | null = null

    try {
      let saved: Models.MoodEntry
      if (target) {
        const updated = await updateEntry.mutate({
          id: target.id,
          payload: {
            intensity: intensity1to5,
            ...moodSlotPatch,
            descriptor: moodWord,
            reflection: note,
          },
        })
        if (moodSlot !== undefined) void recordMomentToHealth(updated)
        if (updated.safetyFlag === true) onSafetyConcern?.()
        refreshReadingOnFirstWords(target.reflection, updated)
        saved = updated
      } else {
        const moonPhase = resolveMoonPhase()
        const settleStartedAt = Date.now()
        liveCoords = await settleAnchorSession(ANCHOR_SETTLE_GRACE_MS)
        sessionFix = { anchor: anchorSessionFix(), place: anchorSessionLabel() }
        if (liveCoords) {
          const placeBudgetMs = ANCHOR_SETTLE_GRACE_MS - (Date.now() - settleStartedAt)
          writtenWhere = writtenWhereOf(liveCoords, await settleAnchorPlace(placeBudgetMs), capturedAt)
        }
        recordPlace()
        const created = await createEntry.mutate({
          intensity: intensity1to5,
          ...moodSlotPatch,
          descriptor: moodWord,
          reflection: note,
          capturedAt,
          ...(resuming ? { resumesThreadId: resuming.threadId } : {}),
          moonPhase,
          clientTimeZone: deviceTimeZone(),
          ...(liveCoords ?? {}),
          ...writtenWhere,
        })
        if (moodSlot !== undefined) void recordMomentToHealth(created)
        if (resuming && user) invalidateResumedThread(user.id, resuming.threadId, resuming.sourceEntryId)
        void cancelTodayDailyReminder()
        followSessionFix({
          saved: { kind: 'created', entryId: created.id },
          anchoredAtSave: liveCoords !== null,
          placedAtSave: writtenWhere.placeLabel !== undefined,
          capturedAt,
          fix: sessionFix,
        })
        if (created.safetyFlag === true) onSafetyConcern?.()
        markReadingRequested(created.id, savedAt.getTime())
        saved = created
      }
      if (!target) invalidateEchoesReads(saved.userId)
      onSave(saved)
    } catch (error) {
      if (isTodayAlreadyExists(error)) {
        await meetTodaysEntry({ reflection: note, intensity: intensity1to5, descriptor: moodWord, moodSlot }, resuming, savedAt.getTime())
        return
      }
      if (target && isPastEntryLocked(error)) {
        const attempt = { reflection: note, intensity: intensity1to5, descriptor: moodWord, moodSlot }
        if (await setAside(target, attempt)) return
      }
      if (!target && isNetworkFailure(error)) {
        const queued = queueOfflineCreate({
          intensity: intensity1to5,
          ...moodSlotPatch,
          descriptor: moodWord,
          reflection: note,
          capturedAt,
          ...(resuming ? { resumesThreadId: resuming.threadId } : {}),
          moonPhase: resolveMoonPhase(),
          clientTimeZone: deviceTimeZone(),
          ...(liveCoords ?? {}),
          ...writtenWhere,
        }, resuming)
        if (queued && sessionFix) {
          followSessionFix({
            saved: { kind: 'queued', outboxId: queued.outboxId },
            anchoredAtSave: liveCoords !== null,
            placedAtSave: writtenWhere.placeLabel !== undefined,
            capturedAt,
            fix: sessionFix,
          })
        }
        onSave(queued?.optimistic ?? null)
        return
      }
      setShowError(true)
      onError?.()
    }
  }

  const commit = async (args: CommitArgs) => {
    if (isPending || args.note.length > REFLECTION_MAX_LENGTH) return
    setShowError(false)
    setCommitting(true)
    try {
      await saveOnce(args)
    } finally {
      setCommitting(false)
    }
  }

  const resetError = () => setShowError(false)

  return {
    commit,
    isPending,
    showError,
    resetError,
  } as const
}
