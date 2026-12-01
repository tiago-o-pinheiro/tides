import { getQueryData, setQueryData } from '@tides/react-kit'
import { type Models } from '@tides/models'

export const dayExtrasKey = (entryId: string) => ['day-extras', entryId] as const

export const patchDayExtras = (
  entryId: string,
  patch: (extras: Models.DayExtras) => Models.DayExtras,
): void => {
  const current = getQueryData<Models.DayExtras>(dayExtrasKey(entryId))
  if (current === undefined) return
  setQueryData(dayExtrasKey(entryId), patch(current))
}
