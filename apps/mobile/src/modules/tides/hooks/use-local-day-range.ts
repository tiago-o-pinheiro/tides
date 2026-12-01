export type LocalDayRange = {
  from: string
  to: string
}

export const getLocalDayRange = (now: Date = new Date()): LocalDayRange => {
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setDate(end.getDate() + 1)
  return {
    from: start.toISOString(),
    to: end.toISOString(),
  }
}

export const localDayKeyOf = (range: LocalDayRange): string =>
  new Date((Date.parse(range.from) + Date.parse(range.to)) / 2).toISOString().slice(0, 10)
