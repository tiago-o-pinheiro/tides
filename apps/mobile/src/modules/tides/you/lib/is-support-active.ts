import { type Models } from '@tides/models'

export const isSupportActive = (
  sessionSafetyConcern: boolean,
  todayEntryIsCaptured: boolean,
  todayEntry: Pick<Models.MoodEntry, 'safetyFlag'> | null,
): boolean => sessionSafetyConcern || (todayEntryIsCaptured && todayEntry?.safetyFlag === true)
