import { adminEmails } from '../../auth/config'

export const DAILY_READING_MODES = ['off', 'admins', 'all'] as const
export type DailyReadingMode = (typeof DAILY_READING_MODES)[number]

const isDailyReadingMode = (value: string): value is DailyReadingMode =>
  (DAILY_READING_MODES as readonly string[]).includes(value)

export const dailyReadingConfig = {
  mode: (): DailyReadingMode => {
    const raw = process.env.DAILY_READING?.trim().toLowerCase()
    return raw !== undefined && isDailyReadingMode(raw) ? raw : 'off'
  },
}

export const dailyReadingReaches = (
  mode: DailyReadingMode,
  email: string | null | undefined,
): boolean => {
  if (mode === 'all') return true
  if (mode === 'off') return false
  return typeof email === 'string' && adminEmails().has(email.trim().toLowerCase())
}
