import { getLocalDayRange, localDayKeyOf } from './use-local-day-range'

export const dayKeyOfInstant = (iso: string): string => localDayKeyOf(getLocalDayRange(new Date(iso)))

export const dayKeyOfDate = (date: Date): string => localDayKeyOf(getLocalDayRange(date))

export const civilDateOfKey = (dayKey: string): Date => new Date(`${dayKey}T12:00:00`)

export const nightBeforeKey = (dayKey: string): Date => {
  const night = civilDateOfKey(dayKey)
  night.setDate(night.getDate() - 1)
  return night
}
