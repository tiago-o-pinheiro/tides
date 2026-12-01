import { type Models } from '@tides/models'
import { type TranslateFn } from '../../../language'
import { monthWithConnectiveKey } from '../../lib/month-key'

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const HHMM_RE = /^([01]?\d|2[0-3]):([0-5]\d)$/

type BirthUser = Pick<Models.User, 'birthDate' | 'birthTime' | 'birthPlace'>

const readClock = (raw: string | null): string | null => {
  const match = raw ? HHMM_RE.exec(raw.trim()) : null
  if (!match) return null
  return `${match[1]?.padStart(2, '0')}:${match[2]}`
}

const readCity = (raw: string | null): string | null => {
  const city = raw?.split(',')[0]?.trim() ?? ''
  return city.length > 0 ? city : null
}

export const buildBirthMoment = (
  user: BirthUser | null,
  t: TranslateFn,
): string | null => {
  const date = user?.birthDate ? ISO_DATE_RE.exec(user.birthDate.trim()) : null
  if (!date) return null

  const monthIndex = Number(date[2]) - 1
  if (monthIndex < 0 || monthIndex > 11) return null

  const parts = {
    day: String(Number(date[3])),
    month: t(monthWithConnectiveKey(monthIndex)),
    year: date[1] ?? '',
  }
  const time = readClock(user?.birthTime ?? null)
  const place = readCity(user?.birthPlace ?? null)

  if (time && place) return t('you.natal.sky.moment', { ...parts, time, place })
  if (place) return t('you.natal.sky.moment.no-time', { ...parts, place })
  if (time) return t('you.natal.sky.moment.no-place', { ...parts, time })
  return t('you.natal.sky.moment.date-only', parts)
}
