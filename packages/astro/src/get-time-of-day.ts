import type { TimeOfDay } from './types'

export const getTimeOfDay = (date: Date): TimeOfDay => {
  const hour = date.getHours()
  if (hour >= 5 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 19) return 'noon'
  if (hour >= 19 && hour < 22) return 'evening'
  return 'night'
}
