import type { TranslateFn } from '../../../language'
import { monthWithConnectiveKey } from '../../lib/month-key'
import type { SkyContact } from './select-sky-contact'
import { selectSkyMicro } from './select-sky-micro'

const MS_PER_DAY = 24 * 60 * 60 * 1000

/**
 * A bare day numeral names the next day of that number, so it stays
 * unambiguous only inside one month's reach. Past that the day is named with
 * its month, which holds for a year before the same ambiguity returns one
 * unit up — comfortably past the longest reach an inner-planet passage has.
 */
const PASSAGE_WINDOW_DAYS = 31
const FAR_WINDOW_DAYS = 365

const passageEnd = (windowEnd: string | null, now: Date, t: TranslateFn): string | null => {
  if (windowEnd === null) return null
  const end = new Date(windowEnd)
  if (Number.isNaN(end.getTime())) return null

  const deltaDays = (end.getTime() - now.getTime()) / MS_PER_DAY
  if (deltaDays < 0 || deltaDays > FAR_WINDOW_DAYS) return null

  const day = String(end.getDate())
  if (deltaDays <= PASSAGE_WINDOW_DAYS) return t('notice.sky.date.until', { day })

  return t('notice.sky.date.until.far', {
    day,
    month: t(monthWithConnectiveKey(end.getMonth())),
  })
}

/**
 * The one date a contact card carries. An exact instant is named as the day it
 * falls on; a passage, which has no instant at all, is named by the day it
 * ends — which is what the reader of `A PASSAGE / Mercury · Virgo` wants to
 * know and what the card shipped without.
 */
export const selectContactDate = (
  contact: SkyContact,
  now: Date,
  t: TranslateFn,
): string | null => {
  if (contact.family === 'inner-planet-in-sign') return passageEnd(contact.windowEnd, now, t)
  return selectSkyMicro(contact.exactAt, now, t)
}
