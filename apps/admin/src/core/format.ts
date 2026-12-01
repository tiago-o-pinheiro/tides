const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const parseAsLocalDate = (iso: string): Date => {
  if (!DATE_ONLY_PATTERN.test(iso)) return new Date(iso)
  const [year, month, day] = iso.split('-')
  return new Date(Number(year), Number(month) - 1, Number(day))
}

const MS_PER_MINUTE = 60_000
const MS_PER_DAY = 86_400_000

const countFormatter = new Intl.NumberFormat('en-GB')

export const formatCount = (value: number): string => countFormatter.format(value)

const toLocalDate = (value: string | Date): Date =>
  typeof value === 'string' ? parseAsLocalDate(value) : value

const localMidnight = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

const isSameLocalDay = (left: Date, right: Date): boolean =>
  localMidnight(left) === localMidnight(right)

export const formatDay = (value: string | Date, now: Date = new Date()): string => {
  const date = toLocalDate(value)
  if (Number.isNaN(date.getTime())) return ''
  const dayMonth = `${date.getDate()} ${MONTHS[date.getMonth()]}`
  return date.getFullYear() === now.getFullYear() ? dayMonth : `${dayMonth} ${date.getFullYear()}`
}

const twoDigits = (value: number): string => value.toString().padStart(2, '0')

export const formatClock = (value: string | Date, now: Date = new Date()): string => {
  const date = toLocalDate(value)
  if (Number.isNaN(date.getTime())) return ''
  const time = `${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}`
  return isSameLocalDay(date, now) ? time : `${formatDay(date, now)}, ${time}`
}

export const minutesBetween = (earlier: string | Date, now: Date): number =>
  Math.floor((now.getTime() - toLocalDate(earlier).getTime()) / MS_PER_MINUTE)

const plural = (count: number, one: string, other: string): string =>
  `${count} ${count === 1 ? one : other}`

export const relativeDay = (value: string | Date, now: Date = new Date()): string => {
  const date = toLocalDate(value)
  if (Number.isNaN(date.getTime())) return ''
  const days = Math.round((localMidnight(now) - localMidnight(date)) / MS_PER_DAY)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 60) return `${days} days ago`
  if (days < 365) return `${plural(Math.floor(days / 30), 'month', 'months')} ago`
  return `${plural(Math.floor(days / 365), 'year', 'years')} ago`
}

export const capitalizeFirst = (text: string): string =>
  text.length === 0 ? text : `${text[0]?.toUpperCase() ?? ''}${text.slice(1)}`

export const joinWithAnd = (items: readonly string[]): string => {
  if (items.length <= 1) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1] ?? ''}`
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  es: 'Spanish',
  'pt-br': 'Portuguese (Brazil)',
  pt: 'Portuguese (Brazil)',
  ca: 'Catalan',
}

export const formatLanguageName = (code: string): string =>
  LANGUAGE_NAMES[code.toLowerCase()] ?? code

const LONG_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export const formatLongDate = (value: string | Date): string => {
  const date = toLocalDate(value)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getDate()} ${LONG_MONTHS[date.getMonth()] ?? ''} ${date.getFullYear()}`
}

export const formatDayRange = (startDay: string, endDay: string, now: Date = new Date()): string =>
  `${formatDay(startDay, now)} to ${formatDay(endDay, now)}`

export const sharePct = (part: number, total: number): number | null =>
  total === 0 ? null : (part / total) * 100

export const formatPct = (value: number | null, digits = 0): string => {
  if (value === null || !Number.isFinite(value)) return ''
  const rounded = value.toFixed(digits)
  return `${Number(rounded) === 0 ? '0' : rounded}%`
}

export const formatUsd = (value: number): string => {
  if (value === 0) return '$0'
  if (value < 0.01) return 'under $0.01'
  if (value >= 10) return `$${countFormatter.format(Math.round(value))}`
  return `$${value.toFixed(2)}`
}

const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']

export const numberWord = (value: number): string => NUMBER_WORDS[value] ?? formatCount(value)

export const countNoun = (count: number, one: string, other: string): string =>
  `${formatCount(count)} ${count === 1 ? one : other}`

export const medianOf = (values: readonly number[]): number | null => {
  if (values.length === 0) return null
  const sorted = [...values].sort((left, right) => left - right)
  const middle = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 1) return sorted[middle] ?? null
  return ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2
}

export const dailySpreadText = (values: readonly number[], format: (value: number) => string = formatCount): string => {
  if (values.length === 0) return 'nothing counted yet'
  const low = Math.min(...values)
  const high = Math.max(...values)
  return low === high ? `${format(low)} a day` : `${format(low)} to ${format(high)} a day`
}
