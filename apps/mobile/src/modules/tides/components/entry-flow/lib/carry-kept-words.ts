import type { Models } from '@tides/models'
import {
  keepEntryEditDraft,
  keptWordsOn,
  readEntryEditDraft,
  readKeptWords,
  type EntryEditDraft,
  type KeptMoment,
  type KeptWordsById,
  type KeptWordsOnDay,
} from '../../../../../core/services/cache'
import { editBaselineOf, WRITING_STEP } from './composer-seed'
import { momentSlotOf } from './moment-slot'
import { joinedPageOf, type JoinedPage } from '../../../lib/same-day-join'

const withKeptMoment = (
  page: EntryEditDraft,
  moment: KeptMoment | undefined,
  moodWords: readonly string[],
): EntryEditDraft => {
  if (!moment) return page
  const mood = momentSlotOf({ moodSlot: moment.moodSlot ?? null, descriptor: moment.descriptor }, moodWords)
  return { ...page, mood: mood ?? page.mood, intensity: moment.intensity - 1 }
}

const withoutIds = (kept: KeptWordsById | null, ids: readonly string[]): KeptWordsById =>
  Object.fromEntries(Object.entries(kept ?? {}).filter(([id]) => !ids.includes(id)))

const notYetCarried = (entry: Models.MoodEntry, kept: KeptWordsOnDay, carried: readonly string[]): KeptWordsOnDay | null => {
  if (carried.length === 0) return kept
  if (kept.ids.every((id) => carried.includes(id))) return null
  return keptWordsOn(withoutIds(readKeptWords(), carried), entry.capturedAt)
}

export const carryKeptWords = (
  entry: Models.MoodEntry,
  kept: KeptWordsOnDay,
  moodWords: readonly string[],
): JoinedPage | null => {
  const page: EntryEditDraft =
    readEntryEditDraft(entry.id) ?? editBaselineOf(entry, { step: WRITING_STEP, fallbackMood: null, moodWords })
  const alreadyCarried = page.carried ?? []
  const fresh = notYetCarried(entry, kept, alreadyCarried)
  if (fresh === null) return null
  const joined = joinedPageOf(page.note, fresh.note)
  const carried: EntryEditDraft = {
    ...withKeptMoment(page, fresh.moment, moodWords),
    step: WRITING_STEP,
    note: joined.note,
    entry,
    carried: [...alreadyCarried, ...fresh.ids],
  }
  void keepEntryEditDraft(entry.id, carried)
  return joined
}
