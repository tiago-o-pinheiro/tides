import { solarStateAt, sunriseHourAngleDeg } from './solar-state'

export type DaylightTrend = 'shortening' | 'lengthening' | 'flat'

const DAY_MS = 86_400_000
const DEGREES_PER_HOUR = 15
const FLAT_EPSILON_HOURS = 1 / 60

export const daylightHours = (date: Date, latitude: number): number => {
  const { declinationDeg } = solarStateAt(date.getTime())
  return (2 * sunriseHourAngleDeg(latitude, declinationDeg)) / DEGREES_PER_HOUR
}

export const daylightDeltaMinutes = (now: Date, latitude: number): number => {
  const today = daylightHours(now, latitude)
  const tomorrow = daylightHours(new Date(now.getTime() + DAY_MS), latitude)
  return (tomorrow - today) * 60
}

export const daylightTrend = (now: Date, latitude: number): DaylightTrend => {
  const today = daylightHours(now, latitude)
  const tomorrow = daylightHours(new Date(now.getTime() + DAY_MS), latitude)
  const delta = tomorrow - today
  if (delta <= -FLAT_EPSILON_HOURS) return 'shortening'
  if (delta >= FLAT_EPSILON_HOURS) return 'lengthening'
  return 'flat'
}
