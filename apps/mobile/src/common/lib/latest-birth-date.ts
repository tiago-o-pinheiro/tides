export type BirthDateParts = { d: number; m: number; y: number }

export const MINIMUM_AGE_YEARS = 16

const daysInMonth = (year: number, month0: number): number =>
  new Date(year, month0 + 1, 0).getDate()

export const latestBirthDate = (now: Date = new Date()): BirthDateParts => {
  const year = now.getFullYear() - MINIMUM_AGE_YEARS
  const month0 = now.getMonth()
  return { y: year, m: month0, d: Math.min(now.getDate(), daysInMonth(year, month0)) }
}

const isAfter = (a: BirthDateParts, b: BirthDateParts): boolean =>
  a.y !== b.y ? a.y > b.y : a.m !== b.m ? a.m > b.m : a.d > b.d

export const clampToLatestBirthDate = (
  parts: BirthDateParts,
  now: Date = new Date(),
): BirthDateParts => {
  const latest = latestBirthDate(now)
  return isAfter(parts, latest) ? latest : parts
}
