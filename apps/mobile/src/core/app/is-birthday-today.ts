const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/

const padTwo = (n: number): string => (n < 10 ? `0${n}` : String(n))

export const isBirthdayToday = (
  birthDate: string | null | undefined,
  now: Date = new Date(),
): boolean => {
  if (!birthDate || !ISO_DATE_RE.test(birthDate)) return false
  const birthMonth = birthDate.slice(5, 7)
  const birthDay = birthDate.slice(8, 10)
  const nowMonth = padTwo(now.getMonth() + 1)
  const nowDay = padTwo(now.getDate())
  if (birthMonth === nowMonth && birthDay === nowDay) return true
  const isFeb29 = birthMonth === '02' && birthDay === '29'
  const nowYearIsLeap = new Date(now.getFullYear(), 1, 29).getMonth() === 1
  return isFeb29 && !nowYearIsLeap && nowMonth === '02' && nowDay === '28'
}
