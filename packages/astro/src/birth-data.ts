export type BirthDataInput = {
  birthDate?: string | Date | null
  birthTime?: string | null
  birthPlace?: string | null
  birthPlaceLat?: number | null
  birthPlaceLng?: number | null
}

export type ParsedBirthTime = {
  hour: number
  minute: number
}

const BIRTH_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const BIRTH_TIME_RE = /^(\d{1,2}):([0-5]\d)$/

const isLeapYear = (year: number): boolean =>
  year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)

const daysInMonth = (year: number, month: number): number => {
  if (month === 2) return isLeapYear(year) ? 29 : 28
  return [4, 6, 9, 11].includes(month) ? 30 : 31
}

const civilDateParts = (
  value: string | Date | null | undefined,
): { year: number; month: number; day: number } | null => {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null
    return {
      year: value.getUTCFullYear(),
      month: value.getUTCMonth() + 1,
      day: value.getUTCDate(),
    }
  }
  if (typeof value !== 'string') return null
  const match = BIRTH_DATE_RE.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (year < 1 || month < 1 || month > 12) return null
  if (day < 1 || day > daysInMonth(year, month)) return null
  return { year, month, day }
}

export const isValidBirthDate = (
  value: string | Date | null | undefined,
  now: Date = new Date(),
): boolean => {
  const birth = civilDateParts(value)
  if (!birth || Number.isNaN(now.getTime())) return false
  const today = {
    year: now.getUTCFullYear(),
    month: now.getUTCMonth() + 1,
    day: now.getUTCDate(),
  }
  if (birth.year !== today.year) return birth.year < today.year
  if (birth.month !== today.month) return birth.month < today.month
  return birth.day <= today.day
}

export const parseBirthTime = (
  value: string | null | undefined,
): ParsedBirthTime | null => {
  if (typeof value !== 'string') return null
  const match = BIRTH_TIME_RE.exec(value.trim())
  if (!match) return null
  const hour = Number(match[1])
  const minute = Number(match[2])
  if (hour < 0 || hour > 23) return null
  return { hour, minute }
}

export const normalizeBirthTime = (
  value: string | null | undefined,
): string | null => {
  const parsed = parseBirthTime(value)
  if (!parsed) return null
  return `${String(parsed.hour).padStart(2, '0')}:${String(parsed.minute).padStart(2, '0')}`
}

const isCoordinate = (
  value: number | null | undefined,
  minimum: number,
  maximum: number,
): value is number =>
  typeof value === 'number' &&
  Number.isFinite(value) &&
  value >= minimum &&
  value <= maximum

export const hasValidBirthPlace = (input: BirthDataInput): boolean =>
  typeof input.birthPlace === 'string' &&
  input.birthPlace.trim().length > 0 &&
  isCoordinate(input.birthPlaceLat, -90, 90) &&
  isCoordinate(input.birthPlaceLng, -180, 180)

export const hasCompleteBirthData = (
  input: BirthDataInput,
  now: Date = new Date(),
): boolean =>
  isValidBirthDate(input.birthDate, now) &&
  parseBirthTime(input.birthTime) !== null &&
  hasValidBirthPlace(input)

export const effectiveAstrologyEnabled = (
  input: BirthDataInput & { astrologyEnabled?: boolean | null },
  now: Date = new Date(),
): boolean => input.astrologyEnabled === true && hasCompleteBirthData(input, now)
