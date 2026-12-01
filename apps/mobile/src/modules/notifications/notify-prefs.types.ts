
export type NotifyPrefs = {
  master: boolean
  moonPhase: boolean
  moonSign: boolean
  newInsight: boolean
  dailyReminder: boolean
  dailyReminderHour: number
  lastFiredAt: string | null
  firedThisWeek: number
  weekResetAt: string | null
  dailyReminderFiredAt: string | null
  lastCappedFiredAt?: string | null
  armedMoonPhaseAt?: string[]
  seenInsightIds: string[]
}

export const DEFAULT_DAILY_REMINDER_HOUR = 20

export const DEFAULT_NOTIFY_PREFS: NotifyPrefs = {
  master: false,
  moonPhase: false,
  moonSign: false,
  newInsight: false,
  dailyReminder: false,
  dailyReminderHour: DEFAULT_DAILY_REMINDER_HOUR,
  lastFiredAt: null,
  firedThisWeek: 0,
  weekResetAt: null,
  dailyReminderFiredAt: null,
  seenInsightIds: [],
}
