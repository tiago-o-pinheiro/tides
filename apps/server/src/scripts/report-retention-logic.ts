export type RetentionUserInput = {
  userCreatedAt: Date | string
  entryDays: string[]
}

export type UserRetention = {
  signupDay: string
  cohortWeekStart: string
  entryCount: number
  lastEntryDay: string | null
  lastEntryAgeDays: number | null
  cohortAgeDays: number
  d1: boolean
  d2: boolean
  d7: boolean
  d30: boolean
  week1Active: boolean
  month1Active: boolean
  d1Mature: boolean
  d2Mature: boolean
  d7Mature: boolean
  d30Mature: boolean
  week1Mature: boolean
  month1Mature: boolean
}

export type CohortRow = {
  label: string
  cohortSize: number
  d1: number
  d1Denom: number
  d2: number
  d2Denom: number
  d7: number
  d7Denom: number
  d30: number
  d30Denom: number
  week1Active: number
  week1Denom: number
  month1Active: number
  month1Denom: number
}

export type CohortReport = {
  global: CohortRow
  weekly: CohortRow[]
}

const MS_PER_DAY = 86_400_000

export const toUtcDayKey = (value: Date | string): string => {
  const date = value instanceof Date ? value : new Date(value)
  const year = date.getUTCFullYear()
  const month = `${date.getUTCMonth() + 1}`.padStart(2, '0')
  const day = `${date.getUTCDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const dayKeyToEpochDay = (key: string): number => {
  const parts = key.split('-')
  const year = Number(parts[0])
  const month = Number(parts[1])
  const day = Number(parts[2])
  return Math.floor(Date.UTC(year, month - 1, day) / MS_PER_DAY)
}

export const isoWeekStartKey = (key: string): string => {
  const epochDay = dayKeyToEpochDay(key)
  const weekday = ((epochDay - 4) % 7 + 7) % 7
  const mondayEpochDay = epochDay - weekday
  return toUtcDayKey(new Date(mondayEpochDay * MS_PER_DAY))
}

export const computeUserRetention = (
  input: RetentionUserInput,
  reportAsOf: Date | string,
): UserRetention => {
  const signupDay = toUtcDayKey(input.userCreatedAt)
  const signupEpochDay = dayKeyToEpochDay(signupDay)
  const asOfEpochDay = dayKeyToEpochDay(toUtcDayKey(reportAsOf))

  const offsets = input.entryDays.map((day) => dayKeyToEpochDay(day) - signupEpochDay)
  const returnedOn = (target: number): boolean => offsets.some((offset) => offset === target)
  const activeInRange = (from: number, to: number): boolean =>
    offsets.some((offset) => offset >= from && offset <= to)

  const lastEntryEpochDay = input.entryDays.length
    ? Math.max(...input.entryDays.map(dayKeyToEpochDay))
    : null

  const cohortAgeDays = asOfEpochDay - signupEpochDay
  const isMatureAt = (windowEndDay: number): boolean => cohortAgeDays >= windowEndDay

  return {
    signupDay,
    cohortWeekStart: isoWeekStartKey(signupDay),
    entryCount: input.entryDays.length,
    lastEntryDay:
      lastEntryEpochDay === null ? null : toUtcDayKey(new Date(lastEntryEpochDay * MS_PER_DAY)),
    lastEntryAgeDays: lastEntryEpochDay === null ? null : asOfEpochDay - lastEntryEpochDay,
    cohortAgeDays,
    d1: returnedOn(1),
    d2: returnedOn(2),
    d7: returnedOn(7),
    d30: returnedOn(30),
    week1Active: activeInRange(1, 7),
    month1Active: activeInRange(8, 30),
    d1Mature: isMatureAt(1),
    d2Mature: isMatureAt(2),
    d7Mature: isMatureAt(7),
    d30Mature: isMatureAt(30),
    week1Mature: isMatureAt(7),
    month1Mature: isMatureAt(30),
  }
}

const emptyRow = (label: string): CohortRow => ({
  label,
  cohortSize: 0,
  d1: 0,
  d1Denom: 0,
  d2: 0,
  d2Denom: 0,
  d7: 0,
  d7Denom: 0,
  d30: 0,
  d30Denom: 0,
  week1Active: 0,
  week1Denom: 0,
  month1Active: 0,
  month1Denom: 0,
})

const accumulate = (row: CohortRow, user: UserRetention): void => {
  row.cohortSize += 1
  if (user.d1Mature) {
    row.d1Denom += 1
    row.d1 += user.d1 ? 1 : 0
  }
  if (user.d2Mature) {
    row.d2Denom += 1
    row.d2 += user.d2 ? 1 : 0
  }
  if (user.d7Mature) {
    row.d7Denom += 1
    row.d7 += user.d7 ? 1 : 0
  }
  if (user.d30Mature) {
    row.d30Denom += 1
    row.d30 += user.d30 ? 1 : 0
  }
  if (user.week1Mature) {
    row.week1Denom += 1
    row.week1Active += user.week1Active ? 1 : 0
  }
  if (user.month1Mature) {
    row.month1Denom += 1
    row.month1Active += user.month1Active ? 1 : 0
  }
}

export const aggregateCohorts = (users: UserRetention[]): CohortReport => {
  const global = emptyRow('global')
  const byWeek = new Map<string, CohortRow>()

  for (const user of users) {
    accumulate(global, user)
    const row = byWeek.get(user.cohortWeekStart) ?? emptyRow(user.cohortWeekStart)
    accumulate(row, user)
    byWeek.set(user.cohortWeekStart, row)
  }

  const weekly = [...byWeek.values()].sort((left, right) =>
    left.label < right.label ? -1 : left.label > right.label ? 1 : 0,
  )

  return { global, weekly }
}
