import { newestWithin } from '@tides/awareness-engine'
import { type TranslationKey } from '@tides/translations'
import { cyclePick } from '../../lib/cycle-pick'
import { localDayOfYear } from '../../lib/local-day-index'

export type PressureTurnEntry = {
  capturedAt: string
  pressureHpa: number | null
}

export type PressureTurnDirection = 'falling' | 'rising'

export type PressureTurnResult = {
  direction: PressureTurnDirection
  key: TranslationKey
}

export type SelectPressureTurnInput = {
  entries: readonly PressureTurnEntry[]
  now: Date
}

export const PRESSURE_TURN_HPA_THRESHOLD = 6

/**
 * The copy is present tense — "the air is heavier now" — so the latest entry
 * must itself be recent, not merely close to the one before it. That is a
 * different question from `PRESSURE_TURN_MAX_GAP_DAYS` below (were the two
 * readings close enough to compare?) and gets its own constant on purpose: a
 * comparison can be honest between two old readings, but "now" cannot be
 * months old. One day, tight on purpose: v1 checks in at most once daily, so
 * a "now" older than a day is already describing a different day than the
 * one the reader is in.
 */
export const PRESSURE_TURN_MAX_LATEST_AGE_DAYS = 1

/**
 * The prior entry must sit within this many days of the latest one, or "since
 * your last entry" would compare today against a pressure history the app
 * never actually saw. Two days, not one: v1 allows at most one entry per day,
 * so a user who skips a single calendar day still gets an honest comparison;
 * a wider window would let the sentence speak past a gap it cannot see into.
 */
export const PRESSURE_TURN_MAX_GAP_DAYS = 2

const DAY_MS = 86_400_000

export const PRESSURE_TURN_FALLING_KEYS = [
  'notice.pressure.falling.v1',
  'notice.pressure.falling.v2',
  'notice.pressure.falling.v3',
] as const

export const PRESSURE_TURN_RISING_KEYS = [
  'notice.pressure.rising.v1',
  'notice.pressure.rising.v2',
  'notice.pressure.rising.v3',
] as const

const latestTwoOf = (
  entries: readonly PressureTurnEntry[],
  now: Date,
): readonly [PressureTurnEntry, PressureTurnEntry] | null => {
  const [latest, previous] = newestWithin(entries, {
    ageOf: (entry) => now.getTime() - new Date(entry.capturedAt).getTime(),
    accept: (entry) => entry.pressureHpa !== null,
    limit: 2,
  })
  if (latest === undefined || previous === undefined) return null
  return [latest, previous]
}

/**
 * A today-versus-your-last-entry fact, read entirely from the two most recent
 * kept entries. The latest is only allowed to stand in for "now" once it is
 * verified recent against the real clock (`PRESSURE_TURN_MAX_LATEST_AGE_DAYS`,
 * checked first and before anything else is computed); the one before it is
 * only allowed to stand in for "your last entry" once it is verified close
 * enough to the latest for the comparison to be honest
 * (`PRESSURE_TURN_MAX_GAP_DAYS`). Two different gates for two different
 * claims — a reading can pass one and fail the other.
 */
export const selectPressureTurn = ({ entries, now }: SelectPressureTurnInput): PressureTurnResult | null => {
  const pair = latestTwoOf(entries, now)
  if (pair === null) return null
  const [latest, previous] = pair

  const nowAt = now.getTime()
  const latestAt = new Date(latest.capturedAt).getTime()
  const previousAt = new Date(previous.capturedAt).getTime()
  if (Number.isNaN(nowAt) || Number.isNaN(latestAt) || Number.isNaN(previousAt)) return null

  const latestAgeDays = (nowAt - latestAt) / DAY_MS
  if (latestAgeDays < 0 || latestAgeDays > PRESSURE_TURN_MAX_LATEST_AGE_DAYS) return null

  const gapDays = (latestAt - previousAt) / DAY_MS
  if (gapDays > PRESSURE_TURN_MAX_GAP_DAYS) return null

  const delta = (latest.pressureHpa as number) - (previous.pressureHpa as number)
  const direction: PressureTurnDirection | null =
    delta <= -PRESSURE_TURN_HPA_THRESHOLD ? 'falling' : delta >= PRESSURE_TURN_HPA_THRESHOLD ? 'rising' : null
  if (direction === null) return null

  const keys = direction === 'falling' ? PRESSURE_TURN_FALLING_KEYS : PRESSURE_TURN_RISING_KEYS
  return { direction, key: cyclePick(keys, localDayOfYear(now)) }
}
