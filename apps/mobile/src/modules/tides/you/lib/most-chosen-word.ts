import { type Models } from '@tides/models'
import { wordDayCounts } from './word-day-counts'

export const mostChosenSlot = (
  entries: readonly Models.AffectFieldEntry[],
  now: Date,
  windowDays: number,
): number | null => wordDayCounts(entries, now, windowDays)[0]?.slot ?? null
