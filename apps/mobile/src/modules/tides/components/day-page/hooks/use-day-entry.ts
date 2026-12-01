import { type Models } from '@tides/models'
import { useDayEntryState } from './use-day-entry-state'

type UseDayEntryArgs = {
  entryId: string | null
  known: Models.MoodEntry | null
}

export const useDayEntry = (args: UseDayEntryArgs): Models.MoodEntry | null => useDayEntryState(args).entry
