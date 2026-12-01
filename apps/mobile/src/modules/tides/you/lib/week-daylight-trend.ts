import { daylightTrend, type DaylightTrend } from '@tides/astro'
import { currentLocalWeek } from '../../lib/local-week'

export const weekDaylightTrend = (now: Date, latitude: number): DaylightTrend =>
  daylightTrend(currentLocalWeek(now).weekStart, latitude)
