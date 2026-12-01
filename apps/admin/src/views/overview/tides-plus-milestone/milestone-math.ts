import type { Models } from '@tides/models'
import { countNoun, formatCount, formatDay } from '../../../core/format'
import { daysBetween, shiftDay } from '../../../core/series'

export const TIDES_PLUS_DECISION_DAY = '2026-09-03'
export const PACE_WINDOW_DAYS = 28
const PACE_SMALL_GAIN = 30
const PEOPLE_MINOR_STEP = 50
const PEOPLE_LABEL_STEP = 250
const DAYS_PER_WEEK = 7

export interface GaugeTick {
  at: number
  major: boolean
  label: string | null
}

export interface PaceReading {
  text: string
  smallSample: boolean
}

const clampFraction = (value: number): number => Math.min(1, Math.max(0, value))

export const peopleFraction = (people: number, threshold: number): number =>
  threshold <= 0 ? 0 : clampFraction(people / threshold)

export const peopleTicks = (threshold: number): GaugeTick[] => {
  const steps = Math.max(1, Math.round(threshold / PEOPLE_MINOR_STEP))
  return Array.from({ length: steps + 1 }, (_, index) => {
    const value = Math.round((threshold * index) / steps)
    const labelled = value % PEOPLE_LABEL_STEP === 0 || index === steps
    return { at: index / steps, major: labelled, label: labelled ? formatCount(value) : null }
  })
}

export const calendarFraction = (today: string, start: string, deadline: string): number => {
  const span = daysBetween(start, deadline)
  return span <= 0 ? 1 : clampFraction(daysBetween(start, today) / span)
}

const firstOfNextMonth = (dayKey: string): string => {
  const [year = 0, month = 1] = dayKey.split('-').map(Number)
  const next = new Date(Date.UTC(year, month, 1))
  return next.toISOString().slice(0, 10)
}

export const calendarTicks = (start: string, deadline: string, now: Date): GaugeTick[] => {
  const span = daysBetween(start, deadline)
  const ticks: GaugeTick[] = [{ at: 0, major: true, label: formatDay(start, now) }]
  for (let month = firstOfNextMonth(start); month < deadline; month = firstOfNextMonth(month)) {
    ticks.push({ at: daysBetween(start, month) / span, major: false, label: null })
  }
  ticks.push({ at: 1, major: true, label: formatDay(deadline, now) })
  return ticks
}

export const timeLeftText = (daysRemaining: number): string => {
  if (daysRemaining <= 0) return 'today'
  if (daysRemaining < DAYS_PER_WEEK * 2) return `in ${countNoun(daysRemaining, 'day', 'days')}`
  return `in ${formatCount(Math.round(daysRemaining / DAYS_PER_WEEK))} weeks`
}

const changeText = (gain: number): string => {
  if (gain === 0) return 'level'
  const direction = gain > 0 ? 'up' : 'down'
  return `${direction} ${countNoun(Math.abs(gain), 'person', 'people')}`
}

export const paceReading = (pulse: Models.AdminPulse, today: string): PaceReading | null => {
  const { metricHistoryStartsOn, metricDays, trigger } = pulse
  if (metricHistoryStartsOn === null) return null
  if (daysBetween(metricHistoryStartsOn, today) < PACE_WINDOW_DAYS) return null
  if (trigger.monthlyActiveUsers >= trigger.threshold) return null

  const latest = [...metricDays].sort((left, right) => left.day.localeCompare(right.day)).at(-1)
  if (latest === undefined) return null
  const earlier = metricDays.find((day) => day.day === shiftDay(latest.day, -PACE_WINDOW_DAYS))
  if (earlier === undefined) return null

  const gain = latest.serverMau - earlier.serverMau
  const remaining = trigger.threshold - latest.serverMau
  const daysToThreshold = gain > 0 ? (remaining / gain) * PACE_WINDOW_DAYS : Number.POSITIVE_INFINITY
  const first =
    daysToThreshold < trigger.daysRemaining
      ? `${formatCount(trigger.threshold)} people a month comes first`
      : 'the date comes first'

  return {
    text: `At the past four weeks' pace, ${changeText(gain)}, ${first}.`,
    smallSample: Math.abs(gain) < PACE_SMALL_GAIN,
  }
}
