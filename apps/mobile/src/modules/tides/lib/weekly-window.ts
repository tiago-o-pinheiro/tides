import { type Models } from '@tides/models'
import { currentLocalWeek, localWeekKey } from './local-week'

export const completedWeekEndKey = (now: Date): string =>
  localWeekKey(currentLocalWeek(now).weekStart)

export const isWeeklyForCompletedWeek = (
  weekly: Models.InsightItem | null | undefined,
  now: Date,
): boolean => {
  if (!weekly) return false
  return weekly.contextJson?.weekEnd === completedWeekEndKey(now)
}
