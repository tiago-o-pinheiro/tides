const DAY_MS = 86_400_000

export const localNoonOffset = (date: Date, dayOffset: number): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + dayOffset, 12, 0, 0, 0)

export const localDayOfYear = (date: Date): number => {
  const startOfYearNoon = localNoonOffset(new Date(date.getFullYear(), 0, 1), 0)
  const noonOfDay = localNoonOffset(date, 0)
  return Math.round((noonOfDay.getTime() - startOfYearNoon.getTime()) / DAY_MS) + 1
}
