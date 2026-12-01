import type { Models } from '@tides/models'
import {
  discardEntryEditDraft,
  discardKeptWords,
  discardNewEntryDrafts,
  keepEntryEditDraft,
  keepNewEntryDraft,
  readEntryEditDraft,
  readEntryEditDrafts,
  readNewEntryDraft,
  type EntryEditDraft,
} from '../../../../../core/services/cache'
import { localDayKeyNow } from '../../../lib/daily-beats'
import { isSameLocalDay } from '../../../lib/same-local-day'
import { setAsideEditDraftIfStranded } from '../../../lib/stranded-pages'
import { type ComposerValues } from './composer-seed'

export type ComposerDraftOwner = {
  entry: Models.MoodEntry | null
  carriesNewEntryDraft: boolean
  carried: readonly string[]
}

export type TodaysKeptPage = {
  entry: Models.MoodEntry
  draft: EntryEditDraft
}

type KeepOptions = {
  committing: boolean
  submittedDayKey?: string | undefined
}

export const readComposerDraft = (entryId: string | null): EntryEditDraft | null =>
  entryId === null ? readNewEntryDraft() : readEntryEditDraft(entryId)

export const readTodaysKeptPage = (now: Date): TodaysKeptPage | null => {
  for (const [entryId, draft] of readEntryEditDrafts()) {
    if (draft.entry?.id === entryId && isSameLocalDay(draft.entry.capturedAt, now)) return { entry: draft.entry, draft }
  }
  return null
}

export const keepComposerDraft = (
  { entry, carriesNewEntryDraft, carried }: ComposerDraftOwner,
  values: ComposerValues,
  { committing, submittedDayKey }: KeepOptions = { committing: false },
): void => {
  if (entry === null) {
    const dayKey = committing && submittedDayKey !== undefined ? submittedDayKey : localDayKeyNow()
    keepNewEntryDraft(dayKey, committing ? { ...values, committing: true } : values)
    return
  }
  const draft: EntryEditDraft = { ...values, entry, ...(carried.length > 0 ? { carried } : {}) }
  void keepEntryEditDraft(entry.id, draft, { carriesNewEntryDraft }).then((stored) => {
    if (stored) void setAsideEditDraftIfStranded(entry.id, new Date())
  })
}

export const discardComposerDraft = ({ entry, carriesNewEntryDraft }: ComposerDraftOwner): void => {
  if (entry === null) discardNewEntryDrafts()
  else discardEntryEditDraft(entry.id, { carriesNewEntryDraft })
}

export const settleCarriedWords = (carried: readonly string[]): void => {
  if (carried.length > 0) void discardKeptWords(carried)
}
