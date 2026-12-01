const isLeapYear = (year: number): boolean => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0

export const isUnder = (birthDate: Date | null, years: number, now: Date): boolean => {
  if (birthDate === null) return false
  const year = birthDate.getUTCFullYear() + years
  const month = birthDate.getUTCMonth()
  const day = birthDate.getUTCDate()
  const fallsOnMissingLeapDay = month === 1 && day === 29 && !isLeapYear(year)
  const anniversary = fallsOnMissingLeapDay ? Date.UTC(year, 2, 1) : Date.UTC(year, month, day)
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  return today < anniversary
}
