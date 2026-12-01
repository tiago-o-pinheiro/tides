import { fellOnSameLocalDay } from './notify-cadence'


export const SCHEDULE_AHEAD_REMINDER = 7
export const DAILY_REMINDER_HOUR = 20

export const localDayKey = (at: Date): string =>
  `${at.getFullYear()}-${at.getMonth()}-${at.getDate()}`

export type LastFiredStamps = {
  anyTrigger: string | null
  dailyReminder: string | null
}

const stampFellToday = (stamp: string | null, now: Date): boolean => {
  if (!stamp) return false
  const at = new Date(stamp)
  if (Number.isNaN(at.getTime())) return false
  return fellOnSameLocalDay(at, now)
}

export const computeDailyReminderTimes = (
  now: Date,
  moonDays: ReadonlySet<string>,
  lastFired: LastFiredStamps,
  todayEntryLogged: boolean,
  hour: number = DAILY_REMINDER_HOUR,
): Date[] => {
  const somethingFiredToday =
    stampFellToday(lastFired.anyTrigger, now) ||
    stampFellToday(lastFired.dailyReminder, now)

  const times: Date[] = []
  for (let dayOffset = 0; dayOffset < SCHEDULE_AHEAD_REMINDER; dayOffset += 1) {
    const target = new Date(now)
    target.setDate(target.getDate() + dayOffset)
    target.setHours(hour, 0, 0, 0)
    if (moonDays.has(localDayKey(target))) continue
    if (dayOffset === 0) {
      if (target.getTime() <= now.getTime()) continue
      if (somethingFiredToday) continue
      if (todayEntryLogged) continue
    }
    times.push(target)
  }
  return times
}
