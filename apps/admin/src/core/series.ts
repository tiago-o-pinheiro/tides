const MS_PER_DAY = 86_400_000

const dayKeyOf = (date: Date): string => date.toISOString().slice(0, 10)

const dayStart = (dayKey: string): number => Date.parse(`${dayKey}T00:00:00.000Z`)

export const shiftDay = (dayKey: string, days: number): string =>
  dayKeyOf(new Date(dayStart(dayKey) + days * MS_PER_DAY))

export const daysBetween = (fromDay: string, toDay: string): number =>
  Math.round((dayStart(toDay) - dayStart(fromDay)) / MS_PER_DAY)

export const dayKeysEndingOn = (endDay: string, count: number): string[] =>
  Array.from({ length: count }, (_, index) => shiftDay(endDay, index - count + 1))

export const dayKeysBetween = (startDay: string, endDay: string): string[] =>
  dayKeysEndingOn(endDay, Math.max(0, daysBetween(startDay, endDay) + 1))

export const zeroFill = (
  days: readonly string[],
  points: ReadonlyArray<{ date: string; count: number }>,
): Array<{ date: string; count: number }> => {
  const counts = new Map(points.map((point) => [point.date, point.count]))
  return days.map((date) => ({ date, count: counts.get(date) ?? 0 }))
}

export const utcDayOf = (instant: string): string => instant.slice(0, 10)

export const trailingAverage = (values: readonly number[], window: number): Array<number | null> =>
  values.map((_, index) => {
    if (index + 1 < window) return null
    const slice = values.slice(index + 1 - window, index + 1)
    return slice.reduce((sum, value) => sum + value, 0) / window
  })

const ISO_WEEK_PATTERN = /^(\d{4})-W(\d{2})$/

export const isoWeekStart = (isoWeek: string): string | null => {
  const match = ISO_WEEK_PATTERN.exec(isoWeek)
  if (match === null) return null
  const fourthOfJanuary = Date.UTC(Number(match[1]), 0, 4)
  const isoWeekday = new Date(fourthOfJanuary).getUTCDay() || 7
  const firstMonday = fourthOfJanuary - (isoWeekday - 1) * MS_PER_DAY
  return dayKeyOf(new Date(firstMonday + (Number(match[2]) - 1) * 7 * MS_PER_DAY))
}
