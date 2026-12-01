import { type Models } from '@tides/models'
import { hasMood } from './lib/has-mood'

export type AnniversaryPeriod = 'week' | 'month' | 'year'

export type AnniversaryMatch = {
  entry: Models.MoodEntry
  period: AnniversaryPeriod
}

type LocalDay = { y: number; m: number; d: number }

const toLocalDay = (date: Date): LocalDay => ({
  y: date.getFullYear(),
  m: date.getMonth(),
  d: date.getDate(),
})

const localDayOfKey = (dayKey: string | null | undefined): LocalDay | null => {
  const match = dayKey === null || dayKey === undefined ? null : /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayKey)
  return match === null ? null : { y: Number(match[1]), m: Number(match[2]) - 1, d: Number(match[3]) }
}

const sameLocalDay = (a: LocalDay, b: LocalDay): boolean =>
  a.y === b.y && a.m === b.m && a.d === b.d

const lastDayOfMonth = (year: number, monthZeroBased: number): number => {
  return new Date(year, monthZeroBased + 1, 0).getDate()
}

const targetLocalDayFor = (today: LocalDay, period: AnniversaryPeriod): LocalDay => {
  if (period === 'week') {
    const d = new Date(today.y, today.m, today.d - 7)
    return toLocalDay(d)
  }
  if (period === 'month') {
    const targetMonth = today.m - 1
    const targetYear = targetMonth < 0 ? today.y - 1 : today.y
    const normalisedMonth = (targetMonth + 12) % 12
    const clampedDay = Math.min(today.d, lastDayOfMonth(targetYear, normalisedMonth))
    return { y: targetYear, m: normalisedMonth, d: clampedDay }
  }
  const targetYear = today.y - 1
  const clampedDay = Math.min(today.d, lastDayOfMonth(targetYear, today.m))
  return { y: targetYear, m: today.m, d: clampedDay }
}

const pad2 = (value: number): string => String(value).padStart(2, '0')

const dayKeyOf = (day: LocalDay): string => `${day.y}-${pad2(day.m + 1)}-${pad2(day.d)}`

const holdsAnythingOfHers = (entry: Models.MoodEntry): boolean =>
  hasMood(entry) || entry.reflection.trim().length > 0

const PERIODS_LONGEST_FIRST: readonly AnniversaryPeriod[] = ['year', 'month', 'week']

export type AnniversaryTargetWindow = {
  period: AnniversaryPeriod
  from: string
  to: string
  dayKey: string
}

export const anniversaryTargetWindows = (
  now: Date = new Date(),
): readonly AnniversaryTargetWindow[] => {
  const today = toLocalDay(now)
  return PERIODS_LONGEST_FIRST.map((period) => {
    const target = targetLocalDayFor(today, period)
    return {
      period,
      dayKey: dayKeyOf(target),
      from: new Date(target.y, target.m, target.d).toISOString(),
      to: new Date(target.y, target.m, target.d + 1).toISOString(),
    }
  })
}

export const findAnniversary = (
  entries: readonly Models.MoodEntry[],
  now: Date = new Date(),
): AnniversaryMatch | null => {
  if (entries.length === 0) return null

  const today = toLocalDay(now)

  type Indexed = { entry: Models.MoodEntry; day: LocalDay; ts: number }
  const indexed: Indexed[] = []
  for (const entry of entries) {
    if (entry.safetyFlag === true) continue
    if (!holdsAnythingOfHers(entry)) continue
    const captured = new Date(entry.capturedAt)
    const ts = captured.getTime()
    if (Number.isNaN(ts)) continue
    const day = localDayOfKey(entry.diaryCard?.localDayKey) ?? toLocalDay(captured)
    if (sameLocalDay(day, today)) continue
    indexed.push({ entry, day, ts })
  }
  if (indexed.length === 0) return null

  for (const period of PERIODS_LONGEST_FIRST) {
    const target = targetLocalDayFor(today, period)
    let best: Indexed | null = null
    for (const candidate of indexed) {
      if (!sameLocalDay(candidate.day, target)) continue
      if (best === null || candidate.ts > best.ts) best = candidate
    }
    if (best !== null) {
      return { entry: best.entry, period }
    }
  }

  return null
}
