import type { Models } from '@tides/models'
import type { TranslateFn } from '../../../../../language'
import { formatPageDateLabel } from '../../../../hooks/journey-date'

export type RelationWell = { quote: string; date: string; entryId: string }

export type RelationConnector = 'down' | 'join' | null

export type RelationSlot = {
  wells: readonly [RelationWell] | readonly [RelationWell, RelationWell]
  connector: RelationConnector
}

export const relationSlotOf = (
  echo: Models.InsightReadingEcho | undefined,
  t: TranslateFn,
): RelationSlot | null => {
  if (!echo) return null
  const date = formatPageDateLabel(new Date(`${echo.localDayKey}T12:00:00`), t, false)
  return { wells: [{ quote: echo.text, date, entryId: echo.moodEntryId }], connector: null }
}
