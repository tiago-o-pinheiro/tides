import type { TranslateFn } from '../../../language'
import { weekdayLongKey } from '../../hooks/journey-date'
import { monthWithConnectiveKey } from '../../lib/month-key'

const MS_PER_DAY = 24 * 60 * 60 * 1000
const MICRO_WINDOW_DAYS = 6

/**
 * A day and a month with no year names the next occurrence of that month,
 * which stays unambiguous inside a year and stops being so outside it.
 */
const FAR_WINDOW_DAYS = 365

/**
 * The exact/peak instant, named as a weekday and the day it falls on — only
 * when it falls within a week of `now`, so "this Thursday" never means a
 * Thursday ten days out (echoes-phase-2-sky-spec.md §5.3). Further out than
 * that the weekday stops carrying the date, so the day is named with its
 * month instead. With no exact instant at all (Mercury Rx, a multi-week
 * ingress) the slot is simply absent — no placeholder.
 *
 * The day numeral is not decoration: on device the weekday alone read as a
 * date the reader could not place, since the same weekday comes round again
 * inside the very window this selector allows.
 */
export const selectSkyMicro = (
  exactAt: string | null,
  now: Date,
  t: TranslateFn,
): string | null => {
  if (exactAt === null) return null
  const exact = new Date(exactAt)
  if (Number.isNaN(exact.getTime())) return null

  const deltaDays = Math.abs(exact.getTime() - now.getTime()) / MS_PER_DAY
  if (deltaDays <= MICRO_WINDOW_DAYS) {
    return `${t(weekdayLongKey(exact.getDay())).toLowerCase()} ${exact.getDate()}`
  }
  if (deltaDays > FAR_WINDOW_DAYS) return null

  return t('notice.sky.date.on.far', {
    day: String(exact.getDate()),
    month: t(monthWithConnectiveKey(exact.getMonth())),
  })
}
