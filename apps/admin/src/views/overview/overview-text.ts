import type { Models } from '@tides/models'
import { countNoun, formatCount, formatPct } from '../../core/format'

const SMALL_COUNT = 30
const LEVEL_SHARE = 0.1
const LEVEL_COUNT = 2

export type ChangeDirection = 'rose' | 'fell' | 'held level'

export const changeDirection = (current: number, previous: number): ChangeDirection => {
  const difference = current - previous
  const isSmall = current < SMALL_COUNT || previous < SMALL_COUNT
  const isLevel = isSmall
    ? Math.abs(difference) <= LEVEL_COUNT
    : Math.abs(difference) <= previous * LEVEL_SHARE
  if (isLevel) return 'held level'
  return difference > 0 ? 'rose' : 'fell'
}

const checkedInClause = (checkInMau: number): string =>
  checkInMau === 0 ? 'none checked in' : `${formatCount(checkInMau)} checked in`

export const readingSentence = (pulse: Models.AdminPulse): string => {
  const people = pulse.serverActive.mau.value
  const checkInMau = pulse.checkInActive.mau.value
  const { signups, checkIns } = pulse.lastSevenDays
  const opened = `${countNoun(people, 'person', 'people')} opened Tides in the past 30 days`
  const checked = people === 0 && checkInMau === 0 ? '' : `, and ${checkedInClause(checkInMau)}`
  return `${opened}${checked}. New accounts ${changeDirection(signups.current, signups.previous)} on the week before; check-ins ${changeDirection(checkIns.current, checkIns.previous)}.`
}

export const weekChangeText = ({ current, previous }: Models.AdminPeriodCompare): string => {
  const difference = current - previous
  if (difference === 0) return 'The same as the 7 days before'
  const isSmall = current < SMALL_COUNT || previous < SMALL_COUNT
  const direction = difference > 0 ? 'more' : 'fewer'
  if (isSmall || previous === 0) {
    return `${formatCount(Math.abs(difference))} ${direction} than the 7 days before`
  }
  return `${formatPct((Math.abs(difference) / previous) * 100)} ${direction} than the 7 days before`
}

export const averageDayText = (pulse: Models.AdminPulse): string =>
  `on an average day, ${formatCount(pulse.stickiness.checkInMonth.averageDau)} of the month's ${formatCount(pulse.checkInActive.mau.value)} checked in`

export interface StickinessTileText {
  value: string
  suffix?: string
  muted: boolean
  smallSample: boolean
  sub: string | null
}

export const stickinessTileText = (pulse: Models.AdminPulse): StickinessTileText => {
  const stickiness = pulse.stickiness.checkInMonth
  if (!stickiness) return { value: '', muted: false, smallSample: false, sub: null }
  if (stickiness.pct === null) {
    return { value: 'Not yet', muted: true, smallSample: false, sub: 'No check-ins in the past 30 days' }
  }
  return {
    value: formatCount(Math.round(stickiness.pct)),
    suffix: '%',
    muted: false,
    smallSample: stickiness.smallSample,
    sub: averageDayText(pulse),
  }
}

export const stickinessDefinition = (pulse: Models.AdminPulse): string => {
  const server = pulse.stickiness.server.pct
  const base =
    'People who checked in on an average day of the past 30, today included, divided by everyone who checked in across those 30 days.'
  return server === null
    ? base
    : `${base} Counting phones that reached the server, over the past 7 days, it is ${formatPct(server)}.`
}
