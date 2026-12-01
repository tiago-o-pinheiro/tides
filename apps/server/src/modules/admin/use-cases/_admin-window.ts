import { MS_PER_DAY } from './_admin-helpers'

export const ADMIN_DEFAULT_RANGE_DAYS = 30

export type AdminDayWindow = {
  start: Date
  startDay: string
  endDay: string
}

export const dayKeyOf = (date: Date): string => date.toISOString().slice(0, 10)

export const utcDayStart = (date: Date): Date =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))

export const addDays = (date: Date, days: number): Date =>
  new Date(date.getTime() + days * MS_PER_DAY)

export const trailingDaysWindow = (days: number, now: Date): AdminDayWindow => {
  const today = utcDayStart(now)
  const start = addDays(today, -(days - 1))
  return { start, startDay: dayKeyOf(start), endDay: dayKeyOf(today) }
}

export const isoWeekStart = (date: Date): Date => {
  const day = utcDayStart(date)
  const daysSinceMonday = (day.getUTCDay() + 6) % 7
  return addDays(day, -daysSinceMonday)
}

export const isoWeekLabel = (weekStart: Date): string => {
  const thursday = addDays(isoWeekStart(weekStart), 3)
  const isoYear = thursday.getUTCFullYear()
  const firstThursday = addDays(isoWeekStart(new Date(Date.UTC(isoYear, 0, 4))), 3)
  const week = Math.round((thursday.getTime() - firstThursday.getTime()) / (7 * MS_PER_DAY)) + 1
  return `${isoYear}-W${String(week).padStart(2, '0')}`
}

export const daysBetween = (fromDay: Date, toDay: Date): number =>
  Math.round((utcDayStart(toDay).getTime() - utcDayStart(fromDay).getTime()) / MS_PER_DAY)
