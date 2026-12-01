const numericPart = (
  parts: Intl.DateTimeFormatPart[],
  type: Intl.DateTimeFormatPartTypes,
): number => Number(parts.find((part) => part.type === type)?.value)

const timeZoneOffsetMs = (utc: Date, timeZone: string): number => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(utc)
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

// Mirrors @tides/astro's localMidnightUtc DST-resolution technique (private
// there), targeting 12:00 instead of 00:00 — a day's real midpoint drifts up
// to 30min off wall-clock noon on a DST-transition day, so it can't be
// derived from civilDayWindow.anchor.
export const localNoonUtc = (dayKey: string, timeZone: string): Date => {
  const [year, month, day] = dayKey.split('-').map(Number)
  const naiveUtc = Date.UTC(year!, month! - 1, day!, 12, 0, 0)
  const firstOffset = timeZoneOffsetMs(new Date(naiveUtc), timeZone)
  let instant = naiveUtc - firstOffset
  const secondOffset = timeZoneOffsetMs(new Date(instant), timeZone)
  if (secondOffset !== firstOffset) instant = naiveUtc - secondOffset
  return new Date(instant)
}
