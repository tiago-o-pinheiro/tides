import { formatCount, formatDay } from '../../../core/format'
import { dayKeysEndingOn, shiftDay, utcDayOf, zeroFill } from '../../../core/series'
import type { BarPoint } from '../../../ui/bar-series'

export const WEEK_DAYS = 7
export const COMPARED_DAYS = WEEK_DAYS * 2

export interface DayCount {
  date: string
  count: number
}

const dayOfMonth = (dayKey: string): string => String(Number(dayKey.slice(8, 10)))

export const fullDaysBefore = (asOf: string, counts: readonly DayCount[]): DayCount[] =>
  zeroFill(dayKeysEndingOn(shiftDay(utcDayOf(asOf), -1), COMPARED_DAYS), counts)

export const weekPoints = (days: readonly DayCount[]): BarPoint[] =>
  days.map((day, index) => ({
    key: day.date,
    label: dayOfMonth(day.date),
    value: day.count,
    muted: index < days.length - WEEK_DAYS,
  }))

export const weekPointTooltip =
  (unit: { one: string; other: string }, now: Date) =>
  (point: BarPoint): string[] => {
    const count = point.value ?? 0
    const day = formatDay(point.key, now)
    return [
      point.muted ? `${day}, the week before` : day,
      `${formatCount(count)} ${count === 1 ? unit.one : unit.other}`,
    ]
  }
