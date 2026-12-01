import {
  localCivilDate,
  localStartOfDay,
  type CivilDate,
} from './compute-current-insights.use-case'

const civilIsoDate = (civil: CivilDate): string => {
  const mm = String(civil.month).padStart(2, '0')
  const dd = String(civil.day).padStart(2, '0')
  return `${civil.year}-${mm}-${dd}`
}

const civilNoonInstant = (civil: CivilDate): Date =>
  new Date(Date.UTC(civil.year, civil.month - 1, civil.day, 12, 0, 0))

const shiftCivilDate = (civil: CivilDate, deltaDays: number): CivilDate => {
  const shifted = new Date(Date.UTC(civil.year, civil.month - 1, civil.day))
  shifted.setUTCDate(shifted.getUTCDate() + deltaDays)
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  }
}

const civilWeekday = (civil: CivilDate): number =>
  new Date(Date.UTC(civil.year, civil.month - 1, civil.day)).getUTCDay()

export type CompletedWeek = {
  weekStart: Date
  weekEnd: Date
  windowKey: string
  weekStartIso: string
  weekEndIso: string
}

export const completedLocalWeek = (
  now: Date,
  lat: number | null,
  lng: number | null,
  clientTimeZone?: string | null,
): CompletedWeek => {
  const todayCivil = localCivilDate(now, lat, lng, clientTimeZone)
  const mondayIndex = (civilWeekday(todayCivil) + 6) % 7
  const thisWeekMonday = shiftCivilDate(todayCivil, -mondayIndex)
  const completedMonday = shiftCivilDate(thisWeekMonday, -7)

  const weekStart = localStartOfDay(civilNoonInstant(completedMonday), lat, lng, clientTimeZone)
  const weekEnd = localStartOfDay(civilNoonInstant(thisWeekMonday), lat, lng, clientTimeZone)

  return {
    weekStart,
    weekEnd,
    windowKey: civilIsoDate(completedMonday),
    weekStartIso: civilIsoDate(completedMonday),
    weekEndIso: civilIsoDate(thisWeekMonday),
  }
}

export const currentLocalWeek = (
  now: Date,
  lat: number | null,
  lng: number | null,
  clientTimeZone?: string | null,
): CompletedWeek => {
  const todayCivil = localCivilDate(now, lat, lng, clientTimeZone)
  const mondayIndex = (civilWeekday(todayCivil) + 6) % 7
  const thisWeekMonday = shiftCivilDate(todayCivil, -mondayIndex)
  const nextWeekMonday = shiftCivilDate(thisWeekMonday, 7)

  const weekStart = localStartOfDay(civilNoonInstant(thisWeekMonday), lat, lng, clientTimeZone)
  const weekEnd = localStartOfDay(civilNoonInstant(nextWeekMonday), lat, lng, clientTimeZone)

  return {
    weekStart,
    weekEnd,
    windowKey: civilIsoDate(thisWeekMonday),
    weekStartIso: civilIsoDate(thisWeekMonday),
    weekEndIso: civilIsoDate(nextWeekMonday),
  }
}
