import type { AstroArtKey } from './astro-art.types'

const WEEKLY_KEYS = ['cielo-semana-1', 'cielo-semana-2', 'cielo-semana-3', 'cielo-semana-4'] as const satisfies readonly AstroArtKey[]

const DATE_PREFIX = /^(\d{4})-(\d{2})-(\d{2})/
const MS_PER_DAY = 86_400_000
const DAYS_PER_WEEK = 7
const THURSDAY_INDEX = 4

const isoWeekOf = (year: number, month: number, day: number): number => {
  const date = new Date(Date.UTC(year, month - 1, day))
  const dayIndex = date.getUTCDay() === 0 ? DAYS_PER_WEEK : date.getUTCDay()
  date.setUTCDate(date.getUTCDate() + THURSDAY_INDEX - dayIndex)
  const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1)
  return Math.ceil(((date.getTime() - yearStart) / MS_PER_DAY + 1) / DAYS_PER_WEEK)
}

export const weeklySkyArtKey = (weekStart: string): AstroArtKey => {
  const match = DATE_PREFIX.exec(weekStart)
  if (match === null) return WEEKLY_KEYS[0]
  const week = isoWeekOf(Number(match[1]), Number(match[2]), Number(match[3]))
  return WEEKLY_KEYS[week % WEEKLY_KEYS.length] ?? WEEKLY_KEYS[0]
}
