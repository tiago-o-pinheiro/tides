import type { Models } from '@tides/models'
import {
  discardEntryEditDraftIfUnchanged,
  getPersistedCacheUserId,
  keepWordsAside,
  readCommittingNewEntryDrafts,
  readEntryEditDraft,
  readEntryEditDrafts,
  settleCommittingNewEntryDraft,
  type EntryEditDraft,
  type KeptMoment,
} from '../../../core/services/cache'
import { getLocalDayRange, type LocalDayRange } from '../hooks/use-local-day-range'
import { isSameSave, sameWords, wordsBeyondSaved } from './same-day-join'

export type EditedPage = {
  entry: Pick<Models.MoodEntry, 'id' | 'capturedAt' | 'reflection'>
  note: string
  moment?: KeptMoment | undefined
  carried?: readonly string[] | undefined
  savedNow?: string | undefined
}

export type SetAsideOutcome = 'kept' | 'nothing-new' | 'not-stored'

export type DayEntryLookup =
  | { kind: 'found'; entry: Models.MoodEntry | null }
  | { kind: 'unreachable' }

type StrandedDraftSweep = {
  now: Date
  entryOf?: ((entryId: string) => Models.MoodEntry | null) | undefined
}

export const keptWordsIdOfEdit = (entryId: string): string => `edit:${entryId}`

const dayHasEnded = (capturedAt: string, now: Date): boolean =>
  Date.parse(getLocalDayRange(new Date(capturedAt)).to) <= now.getTime()

const rangeOfDayKey = (dayKey: string): LocalDayRange => {
  const [year = 0, month = 1, day = 1] = dayKey.split('-').map(Number)
  return getLocalDayRange(new Date(year, month - 1, day, 12))
}

export const setAsideEditedPage = async ({
  entry,
  note,
  moment,
  carried = [],
  savedNow,
}: EditedPage): Promise<SetAsideOutcome> => {
  if (savedNow !== undefined && sameWords(savedNow, note)) return 'nothing-new'
  const words = wordsBeyondSaved(entry.reflection, note)
  if (words.trim().length === 0) return 'nothing-new'
  const userId = getPersistedCacheUserId()
  if (userId === null) return 'not-stored'
  const day = getLocalDayRange(new Date(entry.capturedAt))
  const stored = await keepWordsAside({
    id: keptWordsIdOfEdit(entry.id),
    userId,
    from: day.from,
    to: day.to,
    note: words,
    ...(moment ? { moment } : {}),
    supersedes: carried,
  })
  return stored ? 'kept' : 'not-stored'
}

const setAsideDraft = async (
  entryId: string,
  draft: EntryEditDraft,
  entry: Models.MoodEntry,
  savedNow: string | undefined,
): Promise<void> => {
  const outcome = await setAsideEditedPage({ entry, note: draft.note, carried: draft.carried, savedNow })
  if (outcome !== 'not-stored') discardEntryEditDraftIfUnchanged(entryId, draft)
}

let sweeping: Promise<void> = Promise.resolve()

const oneAtATime = (work: () => Promise<void>): Promise<void> => {
  sweeping = sweeping.then(work).catch(() => {})
  return sweeping
}

export const setAsideStrandedEditDrafts = ({ now, entryOf }: StrandedDraftSweep): Promise<void> =>
  oneAtATime(async () => {
    for (const [entryId, draft] of readEntryEditDrafts()) {
      const known = entryOf?.(entryId) ?? null
      const entry = draft.entry ?? known
      if (!entry || !dayHasEnded(entry.capturedAt, now)) continue
      await setAsideDraft(entryId, draft, entry, known?.reflection)
    }
  })

export const setAsideEditDraftIfStranded = (entryId: string, now: Date): Promise<void> =>
  oneAtATime(async () => {
    const draft = readEntryEditDraft(entryId)
    if (!draft?.entry || !dayHasEnded(draft.entry.capturedAt, now)) return
    await setAsideDraft(entryId, draft, draft.entry, undefined)
  })

const attemptOf = (draft: EntryEditDraft) => ({
  reflection: draft.note,
  intensity: draft.intensity + 1,
  descriptor: '',
  moodSlot: draft.mood ?? undefined,
})

export const settleCommittingNewEntryDrafts = (lookUp: (range: LocalDayRange) => Promise<DayEntryLookup>): Promise<void> =>
  oneAtATime(async () => {
    for (const committing of readCommittingNewEntryDrafts()) {
      const day = await lookUp(rangeOfDayKey(committing.dayKey))
      if (day.kind === 'unreachable') continue
      const landed = day.entry !== null && isSameSave(day.entry, attemptOf(committing.draft))
      settleCommittingNewEntryDraft(committing, landed ? 'landed' : 'unsaved')
    }
  })
