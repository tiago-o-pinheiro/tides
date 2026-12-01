const MS_PER_DAY = 86_400_000

export type CivilDayWindow = {
  start: Date
  end: Date
  anchor: Date
}

const numericPart = (
  parts: Intl.DateTimeFormatPart[],
  type: Intl.DateTimeFormatPartTypes,
): number => Number(parts.find((p) => p.type === type)?.value)

const formatterPerTimeZone = (
  locale: string,
  options: Intl.DateTimeFormatOptions,
): ((timeZone: string) => Intl.DateTimeFormat) => {
  const formatters = new Map<string, Intl.DateTimeFormat>()
  return (timeZone) => {
    const held = formatters.get(timeZone)
    if (held !== undefined) return held
    const formatter = new Intl.DateTimeFormat(locale, { ...options, timeZone })
    formatters.set(timeZone, formatter)
    return formatter
  }
}

const wallClockFormatterFor = formatterPerTimeZone('en-US', {
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

const dayKeyFormatterFor = formatterPerTimeZone('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const timeZoneOffsetMs = (utc: Date, timeZone: string): number => {
  const parts = wallClockFormatterFor(timeZone).formatToParts(utc)
  const asIfUtc = Date.UTC(
    numericPart(parts, 'year'),
    numericPart(parts, 'month') - 1,
    numericPart(parts, 'day'),
    numericPart(parts, 'hour'),
    numericPart(parts, 'minute'),
    numericPart(parts, 'second'),
  )
  return asIfUtc - utc.getTime()
}

export const localDayKeyOf = (utc: Date, timeZone: string): string => {
  const parts = dayKeyFormatterFor(timeZone).formatToParts(utc)
  const year = String(numericPart(parts, 'year')).padStart(4, '0')
  const month = String(numericPart(parts, 'month')).padStart(2, '0')
  const day = String(numericPart(parts, 'day')).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const epochDayFromDayKey = (dayKey: string): number => {
  const [year, month, day] = dayKey.split('-').map(Number)
  return Date.UTC(year!, month! - 1, day!) / MS_PER_DAY
}

export const dayKeyFromEpochDay = (epochDay: number): string =>
  new Date(epochDay * MS_PER_DAY).toISOString().slice(0, 10)

export const shiftDayKey = (dayKey: string, deltaDays: number): string =>
  dayKeyFromEpochDay(epochDayFromDayKey(dayKey) + deltaDays)

const MS_PER_HOUR = 3_600_000

const earliestInstantOnDay = (
  dayKey: string,
  timeZone: string,
  naiveUtc: number,
): Date => {
  let lo = naiveUtc - 24 * MS_PER_HOUR
  let hi = naiveUtc + 24 * MS_PER_HOUR
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2)
    if (localDayKeyOf(new Date(mid), timeZone) < dayKey) {
      lo = mid
    } else {
      hi = mid
    }
  }
  return new Date(hi)
}

export const localMidnightUtc = (dayKey: string, timeZone: string): Date => {
  const [year, month, day] = dayKey.split('-').map(Number)
  const naiveUtc = Date.UTC(year!, month! - 1, day!, 0, 0, 0)
  const firstOffset = timeZoneOffsetMs(new Date(naiveUtc), timeZone)

  const firstInstant = naiveUtc - firstOffset
  const firstInstantOffset = timeZoneOffsetMs(new Date(firstInstant), timeZone)
  if (firstInstantOffset === firstOffset) return new Date(firstInstant)

  const secondInstant = naiveUtc - firstInstantOffset
  const secondInstantOffset = timeZoneOffsetMs(new Date(secondInstant), timeZone)
  if (secondInstantOffset === firstInstantOffset) return new Date(secondInstant)

  // Local midnight for this day does not exist — a spring-forward transition
  // lands exactly on it (e.g. America/Havana, America/Santiago). Neither
  // offset candidate is self-consistent because there is no instant whose
  // local reading is dayKey 00:00. The civil day still needs a start: the
  // earliest instant whose local calendar date is dayKey, found by bisecting
  // on the (monotonic) local date rather than trusting an offset fixed point.
  return earliestInstantOnDay(dayKey, timeZone, naiveUtc)
}

export const civilDayWindow = (
  dayKey: string,
  timeZone: string,
): CivilDayWindow => {
  const start = localMidnightUtc(dayKey, timeZone)
  const end = localMidnightUtc(shiftDayKey(dayKey, 1), timeZone)
  const anchor = new Date(start.getTime() + Math.floor((end.getTime() - start.getTime()) / 2))
  return { start, end, anchor }
}

export const isWithinWindow = (
  instant: Date,
  window: CivilDayWindow,
): boolean => {
  const t = instant.getTime()
  return t >= window.start.getTime() && t < window.end.getTime()
}
