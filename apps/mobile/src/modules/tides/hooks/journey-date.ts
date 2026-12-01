import type { TranslationKey } from '@tides/translations'
import type { TranslateFn } from '../../language'

const WEEKDAY_SHORT_KEY: readonly TranslationKey[] = [
  'journey.date.weekday.short.0',
  'journey.date.weekday.short.1',
  'journey.date.weekday.short.2',
  'journey.date.weekday.short.3',
  'journey.date.weekday.short.4',
  'journey.date.weekday.short.5',
  'journey.date.weekday.short.6',
] as const

export const WEEKDAY_LONG_KEY: readonly TranslationKey[] = [
  'journey.date.weekday.long.0',
  'journey.date.weekday.long.1',
  'journey.date.weekday.long.2',
  'journey.date.weekday.long.3',
  'journey.date.weekday.long.4',
  'journey.date.weekday.long.5',
  'journey.date.weekday.long.6',
] as const

const MONTH_SHORT_KEY: readonly TranslationKey[] = [
  'you.birth.date.month.short.jan',
  'you.birth.date.month.short.feb',
  'you.birth.date.month.short.mar',
  'you.birth.date.month.short.apr',
  'you.birth.date.month.short.may',
  'you.birth.date.month.short.jun',
  'you.birth.date.month.short.jul',
  'you.birth.date.month.short.aug',
  'you.birth.date.month.short.sep',
  'you.birth.date.month.short.oct',
  'you.birth.date.month.short.nov',
  'you.birth.date.month.short.dec',
] as const

const pad2 = (value: number): string => (value < 10 ? `0${value}` : String(value))

const WEEKDAY_FALLBACK: TranslationKey = 'journey.date.weekday.short.0'
const MONTH_FALLBACK: TranslationKey = 'you.birth.date.month.short.jan'

export const weekdayShortKey = (weekdayIndex: number): TranslationKey =>
  WEEKDAY_SHORT_KEY[((weekdayIndex % 7) + 7) % 7] ?? WEEKDAY_FALLBACK

export const weekdayLongKey = (weekdayIndex: number): TranslationKey =>
  WEEKDAY_LONG_KEY[((weekdayIndex % 7) + 7) % 7] ?? 'journey.date.weekday.long.0'

const rangeLabel = (
  start: Date,
  end: Date,
  startDay: string,
  endDay: string,
  t: TranslateFn,
): string => {
  const startMonth = t(MONTH_SHORT_KEY[start.getMonth()] ?? MONTH_FALLBACK)
  const endMonth = t(MONTH_SHORT_KEY[end.getMonth()] ?? MONTH_FALLBACK)

  if (start.getFullYear() !== end.getFullYear()) {
    return t('journey.special.weekly.range.cross-year', {
      startDay,
      startMonth,
      endDay,
      endMonth,
      year: String(end.getFullYear()),
    })
  }
  if (start.getMonth() !== end.getMonth()) {
    return t('journey.special.weekly.range.cross-month', {
      startDay,
      startMonth,
      endDay,
      endMonth,
    })
  }
  return t('journey.special.weekly.range.same-month', {
    startDay,
    endDay,
    month: endMonth,
  })
}

type DayLabelOptions = {
  withTime?: boolean
  relative?: 'today' | 'yesterday' | null
  withYear?: boolean
}

const RELATIVE_KEY = {
  today: 'journey.date.today-suffix',
  yesterday: 'journey.date.yesterday-suffix',
} as const satisfies Record<'today' | 'yesterday', TranslationKey>

export const formatDayLabel = (
  date: Date,
  t: TranslateFn,
  { withTime = false, relative = null, withYear = false }: DayLabelOptions = {},
): string => {
  const weekday = t(WEEKDAY_SHORT_KEY[date.getDay()] ?? WEEKDAY_FALLBACK)
  const month = t(MONTH_SHORT_KEY[date.getMonth()] ?? MONTH_FALLBACK)
  const day = relative
    ? `${t(RELATIVE_KEY[relative])} · ${weekday} ${date.getDate()}`
    : `${weekday} ${date.getDate()} ${month}`
  const parts = [withYear ? `${day} ${date.getFullYear()}` : day]
  if (withTime) parts.push(`${pad2(date.getHours())}:${pad2(date.getMinutes())}`)
  return parts.join(' · ')
}

export const formatDayRange = (start: Date, end: Date, t: TranslateFn): string =>
  rangeLabel(start, end, String(start.getDate()), String(end.getDate()), t)

export const formatWeekRangeCompact = (start: Date, end: Date, t: TranslateFn): string =>
  formatDayRange(start, end, t)

export const formatWeekWindowLabel = (start: Date, end: Date, t: TranslateFn): string =>
  formatDayRange(start, end, t).toLowerCase()

export const formatCapturedDateLabel = (
  date: Date,
  t: TranslateFn,
  withYear: boolean,
): string => formatDayLabel(date, t, { withYear })

export const formatPageDateLabel = (date: Date, t: TranslateFn, withTime: boolean): string =>
  formatDayLabel(date, t, { withTime })
