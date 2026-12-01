import type { Models } from '@tides/models'
import { type ResumingThread } from '../../../modules/tides/lib/resuming-thread'
import { createPersistedCache, userKey } from './persisted-cache-core'

export type EntryEditDraft = {
  mood: number | null
  intensity: number
  note: string
  step: 0 | 1 | 2
  entry?: Models.MoodEntry
  carried?: readonly string[]
  committing?: true
  resuming?: ResumingThread | null
}

type EntryEditDrafts = Record<string, EntryEditDraft>

export type EntryEditDraftScope = {
  carriesNewEntryDraft?: boolean
}

export type NewEntryDraftOnDay = {
  dayKey: string
  draft: EntryEditDraft
}

const UNDATED_NEW_ENTRY_KEY = 'new'
const NEW_ENTRY_KEY_PREFIX = 'new:'

const newEntryKeyOf = (dayKey: string): string => `${NEW_ENTRY_KEY_PREFIX}${dayKey}`

const isNewEntryKey = (key: string): boolean =>
  key === UNDATED_NEW_ENTRY_KEY || key.startsWith(NEW_ENTRY_KEY_PREFIX)

const withoutNewEntryDrafts = (drafts: EntryEditDrafts): EntryEditDrafts =>
  Object.fromEntries(Object.entries(drafts).filter(([key]) => !isNewEntryKey(key)))

const latestNewEntryKeyOf = (drafts: EntryEditDrafts): string | null => {
  const dated = Object.keys(drafts).filter((key) => key.startsWith(NEW_ENTRY_KEY_PREFIX)).sort()
  return dated.at(-1) ?? (UNDATED_NEW_ENTRY_KEY in drafts ? UNDATED_NEW_ENTRY_KEY : null)
}

const isEditedEntry = (value: unknown): value is Models.MoodEntry => {
  if (!value || typeof value !== 'object') return false
  const entry = value as Record<string, unknown>
  return (
    typeof entry.id === 'string' &&
    typeof entry.capturedAt === 'string' &&
    typeof entry.reflection === 'string' &&
    typeof entry.intensity === 'number' &&
    typeof entry.descriptor === 'string'
  )
}

const isCarried = (value: unknown): boolean =>
  Array.isArray(value) && value.every((id) => typeof id === 'string')

const isResuming = (value: unknown): boolean => {
  if (value == null) return true
  if (typeof value !== 'object') return false
  const thread = value as Record<string, unknown>
  return typeof thread.threadId === 'string' && typeof thread.label === 'string' &&
    (thread.sourceEntryId === undefined || typeof thread.sourceEntryId === 'string')
}

const isDraft = (value: unknown): value is EntryEditDraft => {
  if (!value || typeof value !== 'object') return false
  const draft = value as Record<string, unknown>
  return (
    (draft.mood === null || (typeof draft.mood === 'number' && draft.mood >= 0 && draft.mood <= 4)) &&
    typeof draft.intensity === 'number' && draft.intensity >= 0 && draft.intensity <= 4 &&
    typeof draft.note === 'string' &&
    (draft.step === 0 || draft.step === 1 || draft.step === 2) &&
    (draft.entry === undefined || isEditedEntry(draft.entry)) &&
    (draft.carried === undefined || isCarried(draft.carried)) &&
    (draft.committing === undefined || draft.committing === true) &&
    isResuming(draft.resuming)
  )
}

const isDrafts = (value: unknown): value is EntryEditDrafts =>
  !!value && typeof value === 'object' && !Array.isArray(value) &&
  Object.values(value).every(isDraft)

export const entryEditDraftCache = createPersistedCache<EntryEditDrafts>({
  storageKey: userKey('tides.cache.entryEditDrafts.v1'),
  version: 1,
  validate: isDrafts,
})

const draftsIn = ({ carriesNewEntryDraft = false }: EntryEditDraftScope): EntryEditDrafts => {
  const drafts = entryEditDraftCache.read() ?? {}
  return carriesNewEntryDraft ? withoutNewEntryDrafts(drafts) : { ...drafts }
}

export const readEntryEditDraft = (entryId: string): EntryEditDraft | null =>
  entryEditDraftCache.read()?.[entryId] ?? null

export const readEntryEditDrafts = (): ReadonlyArray<readonly [entryId: string, draft: EntryEditDraft]> =>
  Object.entries(entryEditDraftCache.read() ?? {}).filter(([key]) => !isNewEntryKey(key))

export const keepEntryEditDraft = (
  entryId: string,
  draft: EntryEditDraft,
  scope: EntryEditDraftScope = {},
): Promise<boolean> => entryEditDraftCache.writeSettled({ ...draftsIn(scope), [entryId]: draft })

export const discardEntryEditDraft = (entryId: string, scope: EntryEditDraftScope = {}): void => {
  const drafts = entryEditDraftCache.read()
  if (!drafts) return
  const next = draftsIn(scope)
  delete next[entryId]
  if (Object.keys(next).length === Object.keys(drafts).length) return
  entryEditDraftCache.write(next)
}

export const discardEntryEditDraftIfUnchanged = (entryId: string, seen: EntryEditDraft): void => {
  if (readEntryEditDraft(entryId) !== seen) return
  discardEntryEditDraft(entryId)
}

export const readNewEntryDraft = (): EntryEditDraft | null => {
  const drafts = entryEditDraftCache.read()
  if (!drafts) return null
  const key = latestNewEntryKeyOf(drafts)
  return key === null ? null : (drafts[key] ?? null)
}

export const readCommittingNewEntryDrafts = (): readonly NewEntryDraftOnDay[] =>
  Object.entries(entryEditDraftCache.read() ?? {}).flatMap(([key, draft]) =>
    key.startsWith(NEW_ENTRY_KEY_PREFIX) && draft.committing === true
      ? [{ dayKey: key.slice(NEW_ENTRY_KEY_PREFIX.length), draft }]
      : [],
  )

export const settleCommittingNewEntryDraft = (
  { dayKey, draft }: NewEntryDraftOnDay,
  outcome: 'landed' | 'unsaved',
): void => {
  const drafts = entryEditDraftCache.read()
  const key = newEntryKeyOf(dayKey)
  if (!drafts || drafts[key] !== draft) return
  const { [key]: _settled, ...rest } = drafts
  if (outcome === 'landed') {
    entryEditDraftCache.write(rest)
    return
  }
  const { committing: _committing, ...unsaved } = draft
  entryEditDraftCache.write({ ...rest, [key]: unsaved })
}

export const keepNewEntryDraft = (dayKey: string, draft: EntryEditDraft): void => {
  entryEditDraftCache.write({ ...draftsIn({ carriesNewEntryDraft: true }), [newEntryKeyOf(dayKey)]: draft })
}

export const discardNewEntryDrafts = (): void => {
  const drafts = entryEditDraftCache.read()
  if (!drafts || !Object.keys(drafts).some(isNewEntryKey)) return
  entryEditDraftCache.write(withoutNewEntryDrafts(drafts))
}
