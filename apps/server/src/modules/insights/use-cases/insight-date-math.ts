import tzLookup from 'tz-lookup'

export const dateTimePartsInZone = (
  instant: Date,
  zone: string,
): { year: number; month: number; day: number; hour: number; minute: number; second: number } => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(instant)
  const lookup = (type: Intl.DateTimeFormatPartTypes): number => {
    const part = parts.find((p) => p.type === type)
    return part ? Number(part.value) : NaN
  }
  let hour = lookup('hour')
  if (hour === 24) hour = 0
  return {
    year: lookup('year'),
    month: lookup('month'),
    day: lookup('day'),
    hour,
    minute: lookup('minute'),
    second: lookup('second'),
  }
}

export type CivilDate = { year: number; month: number; day: number }

const isValidIanaZone = (zone: string): boolean => {
  try {
    // eslint-disable-next-line no-new
    new Intl.DateTimeFormat('en-US', { timeZone: zone })
    return true
  } catch {
    return false
  }
}

/**
 * Preference order: a saved lat/lng always wins when present (unchanged
 * behavior). Only when no location is on file do we fall back to the
 * client-reported IANA zone, and only when that string is itself a valid
 * zone. Absent both, the caller falls back to UTC.
 */
const resolveZone = (
  lat: number | null,
  lng: number | null,
  clientTimeZone?: string | null,
): string | null => {
  if (typeof lat === 'number' && typeof lng === 'number') {
    try {
      return tzLookup(lat, lng)
    } catch {
      // fall through to the client zone, then UTC
    }
  }
  if (typeof clientTimeZone === 'string' && clientTimeZone.length > 0 && isValidIanaZone(clientTimeZone)) {
    return clientTimeZone
  }
  return null
}

export const localCivilDate = (
  reference: Date,
  lat: number | null,
  lng: number | null,
  clientTimeZone?: string | null,
): CivilDate => {
  const zone = resolveZone(lat, lng, clientTimeZone)
  if (zone === null) {
    return {
      year: reference.getUTCFullYear(),
      month: reference.getUTCMonth() + 1,
      day: reference.getUTCDate(),
    }
  }
  const local = dateTimePartsInZone(reference, zone)
  return { year: local.year, month: local.month, day: local.day }
}

const civilDateKey = (date: CivilDate): string =>
  [
    date.year.toString().padStart(4, '0'),
    date.month.toString().padStart(2, '0'),
    date.day.toString().padStart(2, '0'),
  ].join('-')

export const localCivilDayKey = (
  reference: Date,
  lat: number | null,
  lng: number | null,
  clientTimeZone?: string | null,
): string => civilDateKey(localCivilDate(reference, lat, lng, clientTimeZone))

export const localStartOfDay = (
  reference: Date,
  lat: number | null,
  lng: number | null,
  clientTimeZone?: string | null,
): Date => {
  const zone = resolveZone(lat, lng, clientTimeZone)
  if (zone === null) {
    return new Date(
      Date.UTC(
        reference.getUTCFullYear(),
        reference.getUTCMonth(),
        reference.getUTCDate(),
      ),
    )
  }

  const local = dateTimePartsInZone(reference, zone)
  const localMidnightAsUTC = Date.UTC(local.year, local.month - 1, local.day, 0, 0, 0)
  const apparentOffsetMs =
    Date.UTC(
      local.year,
      local.month - 1,
      local.day,
      local.hour,
      local.minute,
      local.second,
    ) - reference.getTime()
  let candidate = new Date(localMidnightAsUTC - apparentOffsetMs)

  const correction = dateTimePartsInZone(candidate, zone)
  const correctionDelta =
    Date.UTC(
      correction.year,
      correction.month - 1,
      correction.day,
      correction.hour,
      correction.minute,
      correction.second,
    ) -
    Date.UTC(local.year, local.month - 1, local.day, 0, 0, 0)
  if (correctionDelta !== 0) {
    candidate = new Date(candidate.getTime() - correctionDelta)
  }
  return candidate
}
