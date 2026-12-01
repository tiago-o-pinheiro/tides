const MS_PER_DAY = 86_400_000

export const dayKeyToEpochDay = (localDayKey: string): number => {
  const [year, month, day] = localDayKey.split('-')
  return Date.UTC(Number(year), Number(month) - 1, Number(day)) / MS_PER_DAY
}

export const epochDayToDayKey = (epochDay: number): string =>
  new Date(epochDay * MS_PER_DAY).toISOString().slice(0, 10)

export const isNextCalendarDay = (fromKey: string, toKey: string): boolean =>
  dayKeyToEpochDay(toKey) - dayKeyToEpochDay(fromKey) === 1

export const dayOfYearAngle = (localDayKey: string): number => {
  const year = localDayKey.slice(0, 4)
  const dayOfYear = dayKeyToEpochDay(localDayKey) - dayKeyToEpochDay(`${year}-01-01`)
  return (dayOfYear / 365.25) * Math.PI * 2
}
