import { type Models } from '@tides/models'
import { lastSentenceOf } from './last-sentence'
import { localEpochDay } from './local-date'

export type DayLine =
  | { kind: 'first-run' }
  | { kind: 'first-day' }
  | { kind: 'yesterday'; entryId: string; quote: string }
  | { kind: 'kept-today' | 'open'; thread: Models.KeptThread }

export type DayLineInput = {
  held: boolean
  safetyConcern: boolean
  termsReadOnly: boolean
  firstCheckinSaved: boolean
  entries: readonly Models.MoodEntry[] | null
  now: Date
  keptThread?: Models.KeptThread | null | undefined
  todayEntryId?: string | undefined
}

const localDayOf = (instant: string): number => localEpochDay(new Date(instant))

const previousEntryOf = (
  entries: readonly Models.MoodEntry[],
  today: number,
): Models.MoodEntry | null =>
  entries
    .filter((entry) => localDayOf(entry.capturedAt) < today)
    .reduce<Models.MoodEntry | null>(
      (newest, entry) =>
        newest === null || Date.parse(entry.capturedAt) > Date.parse(newest.capturedAt)
          ? entry
          : newest,
      null,
    )

const yesterdayLine = (entries: readonly Models.MoodEntry[], today: number): DayLine | null => {
  const previous = previousEntryOf(entries, today)
  if (previous === null || previous.safetyFlag === true) return null
  if (localDayOf(previous.capturedAt) !== today - 1) return null
  const quote = lastSentenceOf(previous.reflection)
  return quote === null ? null : { kind: 'yesterday', entryId: previous.id, quote }
}

export const selectDayLine = ({
  held,
  safetyConcern,
  termsReadOnly,
  firstCheckinSaved,
  entries,
  now,
  keptThread,
  todayEntryId,
}: DayLineInput): DayLine | null => {
  if (safetyConcern) return null
  const today = localEpochDay(now)

  if (held && !termsReadOnly) {
    if (entries === null) return null
    if (previousEntryOf(entries, today) === null) return { kind: 'first-day' }
  }

  if (!held && !firstCheckinSaved && !termsReadOnly) return { kind: 'first-run' }
  if (keptThread) {
    const writtenWithoutResuming =
      (todayEntryId !== undefined && todayEntryId !== keptThread.sourceEntryId) ||
      entries?.some((entry) => localDayOf(entry.capturedAt) === today && entry.id !== keptThread.sourceEntryId)
    return {
      kind: !writtenWithoutResuming && localDayOf(keptThread.chosenAt) === today ? 'kept-today' : 'open',
      thread: keptThread,
    }
  }
  if (held && !termsReadOnly) return null
  if (entries === null) return null
  return yesterdayLine(entries, today)
}
