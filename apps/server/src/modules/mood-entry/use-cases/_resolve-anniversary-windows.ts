import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { MAX_SPAN_MS, MIN_SPAN_MS } from './_resolve-day-range'
import { type AnniversaryWindowsQuery } from '../schemas/mood-entry.schema'

export const ANNIVERSARY_PERIODS = ['year', 'month', 'week'] as const
export type AnniversaryPeriod = (typeof ANNIVERSARY_PERIODS)[number]

export type AnniversaryWindow = {
  period: AnniversaryPeriod
  start?: Date
  end?: Date
  dayKey?: string
}

const MAX_LOOKBACK_MS = 400 * 24 * 60 * 60 * 1000
const MAX_LOOKAHEAD_MS = 26 * 60 * 60 * 1000

const BOUNDS: Record<
  AnniversaryPeriod,
  { from: keyof AnniversaryWindowsQuery; to: keyof AnniversaryWindowsQuery; day: keyof AnniversaryWindowsQuery }
> = {
  year: { from: 'yearFrom', to: 'yearTo', day: 'yearDay' },
  month: { from: 'monthFrom', to: 'monthTo', day: 'monthDay' },
  week: { from: 'weekFrom', to: 'weekTo', day: 'weekDay' },
}

const DAY_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/
const DAY_MS = 24 * 60 * 60 * 1000

const validDayKey = (dayKey: string, now: Date): string => {
  const match = DAY_KEY_PATTERN.exec(dayKey)
  if (!match) return invalid()
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const midnight = new Date(Date.UTC(year, month - 1, day))
  const isRealDate =
    midnight.getUTCFullYear() === year &&
    midnight.getUTCMonth() === month - 1 &&
    midnight.getUTCDate() === day
  if (!isRealDate) return invalid()
  if (midnight.getTime() < now.getTime() - MAX_LOOKBACK_MS - DAY_MS) invalid()
  if (midnight.getTime() > now.getTime() + MAX_LOOKAHEAD_MS) invalid()
  return dayKey
}

const invalid = (): never => {
  throw new DomainError({
    code: 'INVALID_ANNIVERSARY_WINDOW',
    message: 'Invalid anniversary window.',
    statusCode: StatusCodes.BAD_REQUEST,
  })
}

export const resolveAnniversaryWindows = (
  query: AnniversaryWindowsQuery | undefined,
  now: Date = new Date(),
): AnniversaryWindow[] => {
  const windows: AnniversaryWindow[] = []

  for (const period of ANNIVERSARY_PERIODS) {
    const bounds = BOUNDS[period]
    const from = query?.[bounds.from]
    const to = query?.[bounds.to]
    const rawDayKey = query?.[bounds.day]
    const dayKey = rawDayKey ? validDayKey(rawDayKey, now) : undefined

    if (!from || !to) {
      if (dayKey) windows.push({ period, dayKey })
      continue
    }

    const start = new Date(from)
    const end = new Date(to)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) invalid()

    // A local calendar day is 23h or 25h long across a DST change, so the day
    // window the client computes is not always exactly 24h.
    const span = end.getTime() - start.getTime()
    if (span < MIN_SPAN_MS || span > MAX_SPAN_MS) invalid()

    if (start.getTime() < now.getTime() - MAX_LOOKBACK_MS) invalid()
    if (end.getTime() > now.getTime() + MAX_LOOKAHEAD_MS) invalid()

    windows.push(dayKey ? { period, start, end, dayKey } : { period, start, end })
  }

  return windows
}
