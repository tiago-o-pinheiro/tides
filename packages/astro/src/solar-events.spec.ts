import { describe, expect, it } from 'vitest'
import { solarEventsFor } from './solar-events'

// Reference times: U.S. Naval Observatory, Astronomical Applications Department,
// "Sun and Moon Data for One Day" API (aa.usno.navy.mil/api/rstt/oneday),
// queried 2026-09-02 with tz=0, so every value below is UTC. USNO publishes to
// whole minutes, which alone accounts for up to 30s of the tolerance.
const TOLERANCE_MINUTES = 2

type City = { latitude: number; longitude: number }

const BARCELONA: City = { latitude: 41.3874, longitude: 2.1686 }
const SAO_PAULO: City = { latitude: -23.5505, longitude: -46.6333 }
const BELEM: City = { latitude: -1.4558, longitude: -48.5044 }
const LONGYEARBYEN: City = { latitude: 78.22, longitude: 15.65 }

const localSolarMidday = (isoDate: string, city: City): Date =>
  new Date(
    Date.parse(`${isoDate}T12:00:00Z`) - (city.longitude / 15) * 3_600_000,
  )

const utcAt = (isoDate: string, clock: string): Date =>
  new Date(`${isoDate}T${clock}:00Z`)

const minutesApart = (a: Date, b: Date): number =>
  Math.abs(a.getTime() - b.getTime()) / 60_000

type Almanac = {
  city: City
  cityName: string
  date: string
  rise: string
  transit: string
  set: string
}

const ALMANAC: Almanac[] = [
  { city: BARCELONA, cityName: 'Barcelona', date: '2026-06-21', rise: '04:18', transit: '11:53', set: '19:28' },
  { city: BARCELONA, cityName: 'Barcelona', date: '2026-12-21', rise: '07:14', transit: '11:49', set: '16:25' },
  { city: BARCELONA, cityName: 'Barcelona', date: '2026-03-20', rise: '05:55', transit: '11:59', set: '18:03' },
  { city: SAO_PAULO, cityName: 'São Paulo', date: '2026-06-21', rise: '09:48', transit: '15:08', set: '20:29' },
  { city: SAO_PAULO, cityName: 'São Paulo', date: '2026-12-21', rise: '08:17', transit: '15:05', set: '21:52' },
  { city: SAO_PAULO, cityName: 'São Paulo', date: '2026-09-23', rise: '08:55', transit: '14:59', set: '21:03' },
  { city: BELEM, cityName: 'Belém', date: '2026-06-21', rise: '09:15', transit: '15:16', set: '21:17' },
  { city: BELEM, cityName: 'Belém', date: '2026-12-21', rise: '09:06', transit: '15:12', set: '21:18' },
  { city: BELEM, cityName: 'Belém', date: '2026-03-20', rise: '09:18', transit: '15:21', set: '21:25' },
  { city: LONGYEARBYEN, cityName: 'Longyearbyen', date: '2026-08-30', rise: '01:12', transit: '10:58', set: '20:35' },
]

const BARCELONA_DST_WEEKEND: Almanac[] = [
  { city: BARCELONA, cityName: 'Barcelona', date: '2026-03-28', rise: '05:41', transit: '11:56', set: '18:12' },
  { city: BARCELONA, cityName: 'Barcelona', date: '2026-03-29', rise: '05:40', transit: '11:56', set: '18:13' },
  { city: BARCELONA, cityName: 'Barcelona', date: '2026-03-30', rise: '05:38', transit: '11:56', set: '18:14' },
]

const everyDayOf2026 = (): string[] =>
  Array.from({ length: 365 }, (_, index) =>
    new Date(Date.UTC(2026, 0, 1 + index)).toISOString().slice(0, 10),
  )

describe('[solarEventsFor]', () => {
  it.each([...ALMANAC, ...BARCELONA_DST_WEEKEND])(
    'Given $cityName on $date, should place sunrise, solar noon and sunset within two minutes of the USNO almanac',
    ({ city, date, rise, transit, set }) => {
      const events = solarEventsFor(
        localSolarMidday(date, city),
        city.latitude,
        city.longitude,
      )

      expect(events.polar).toBe('none')
      expect(minutesApart(events.sunriseAt!, utcAt(date, rise))).toBeLessThanOrEqual(TOLERANCE_MINUTES)
      expect(minutesApart(events.solarNoonAt, utcAt(date, transit))).toBeLessThanOrEqual(TOLERANCE_MINUTES)
      expect(minutesApart(events.sunsetAt!, utcAt(date, set))).toBeLessThanOrEqual(TOLERANCE_MINUTES)
    },
  )

  it('Given the three days spanning a European spring-forward, should move the sunset instant by a few minutes rather than a whole hour', () => {
    const sunsetMinutesIntoUtcDay = BARCELONA_DST_WEEKEND.map(({ city, date }) => {
      const events = solarEventsFor(localSolarMidday(date, city), city.latitude, city.longitude)
      return (events.sunsetAt!.getTime() - Date.parse(`${date}T00:00:00Z`)) / 60_000
    })

    for (let index = 1; index < sunsetMinutesIntoUtcDay.length; index += 1) {
      const stepMinutes =
        sunsetMinutesIntoUtcDay[index]! - sunsetMinutesIntoUtcDay[index - 1]!
      expect(stepMinutes).toBeGreaterThan(0)
      expect(stepMinutes).toBeLessThan(3)
    }
  })

  it('Given the southern hemisphere, should make the June day shorter than the December day', () => {
    const june = solarEventsFor(localSolarMidday('2026-06-21', SAO_PAULO), SAO_PAULO.latitude, SAO_PAULO.longitude)
    const december = solarEventsFor(localSolarMidday('2026-12-21', SAO_PAULO), SAO_PAULO.latitude, SAO_PAULO.longitude)

    expect(june.daylightMinutes).toBeLessThan(december.daylightMinutes)
    expect(june.daylightMinutes).toBeGreaterThan(10 * 60)
    expect(december.daylightMinutes).toBeLessThan(14 * 60)
  })

  it('Given an equatorial city, should hold day length near twelve hours on every day of the year', () => {
    for (const date of everyDayOf2026()) {
      const events = solarEventsFor(localSolarMidday(date, BELEM), BELEM.latitude, BELEM.longitude)
      expect(events.polar).toBe('none')
      expect(events.daylightMinutes).toBeGreaterThan(12 * 60)
      expect(events.daylightMinutes).toBeLessThan(12 * 60 + 15)
    }
  })

  it('Given a polar latitude at the June solstice, should report midnight sun with no rise or set', () => {
    const events = solarEventsFor(localSolarMidday('2026-06-21', LONGYEARBYEN), LONGYEARBYEN.latitude, LONGYEARBYEN.longitude)

    expect(events.polar).toBe('midnight-sun')
    expect(events.sunriseAt).toBeNull()
    expect(events.sunsetAt).toBeNull()
    expect(events.daylightMinutes).toBe(1440)
    expect(minutesApart(events.solarNoonAt, utcAt('2026-06-21', '10:59'))).toBeLessThanOrEqual(TOLERANCE_MINUTES)
  })

  it('Given a polar latitude at the December solstice, should report polar night with no rise or set', () => {
    const events = solarEventsFor(localSolarMidday('2026-12-21', LONGYEARBYEN), LONGYEARBYEN.latitude, LONGYEARBYEN.longitude)

    expect(events.polar).toBe('polar-night')
    expect(events.sunriseAt).toBeNull()
    expect(events.sunsetAt).toBeNull()
    expect(events.daylightMinutes).toBe(0)
  })

  it.each([
    { date: '2026-02-14', expected: 'polar-night' },
    { date: '2026-04-17', expected: 'none' },
    { date: '2026-04-18', expected: 'midnight-sun' },
    { date: '2026-08-30', expected: 'none' },
    { date: '2026-10-26', expected: 'none' },
    { date: '2026-10-27', expected: 'polar-night' },
  ])(
    'Given Longyearbyen on the boundary day $date, should classify it as $expected exactly as the almanac does',
    ({ date, expected }) => {
      expect(
        solarEventsFor(localSolarMidday(date, LONGYEARBYEN), LONGYEARBYEN.latitude, LONGYEARBYEN.longitude).polar,
      ).toBe(expected)
    },
  )

  it('Given a polar latitude across a whole year, should never return an invalid Date', () => {
    for (const date of everyDayOf2026()) {
      const events = solarEventsFor(localSolarMidday(date, LONGYEARBYEN), LONGYEARBYEN.latitude, LONGYEARBYEN.longitude)

      expect(Number.isNaN(events.solarNoonAt.getTime())).toBe(false)
      expect(Number.isNaN(events.daylightMinutes)).toBe(false)
      for (const instant of [events.sunriseAt, events.sunsetAt]) {
        if (instant !== null) expect(Number.isNaN(instant.getTime())).toBe(false)
      }
      if (events.polar === 'none') {
        expect(events.sunriseAt).not.toBeNull()
        expect(events.sunsetAt).not.toBeNull()
      } else {
        expect(events.sunriseAt).toBeNull()
        expect(events.sunsetAt).toBeNull()
      }
    }
  })

  it('Given the poles and every latitude between them across a year, should stay finite and within a day', () => {
    for (const latitude of [-90, -78.22, -66.6, 0, 45, 66.6, 89.9, 90]) {
      for (const date of everyDayOf2026()) {
        const events = solarEventsFor(localSolarMidday(date, { latitude, longitude: 0 }), latitude, 0)

        expect(Number.isNaN(events.solarNoonAt.getTime())).toBe(false)
        expect(events.daylightMinutes).toBeGreaterThanOrEqual(0)
        expect(events.daylightMinutes).toBeLessThanOrEqual(1440)
      }
    }
  })

  it('Given a non-polar day, should report day length as the span between sunrise and sunset', () => {
    const events = solarEventsFor(localSolarMidday('2026-06-21', BARCELONA), BARCELONA.latitude, BARCELONA.longitude)
    const span = (events.sunsetAt!.getTime() - events.sunriseAt!.getTime()) / 60_000

    expect(events.daylightMinutes).toBe(span)
  })

  it('Given the same latitude one degree further west, should move solar noon four minutes later', () => {
    const east = solarEventsFor(localSolarMidday('2026-06-21', { latitude: 41.3874, longitude: 3.1686 }), 41.3874, 3.1686)
    const west = solarEventsFor(localSolarMidday('2026-06-21', { latitude: 41.3874, longitude: 2.1686 }), 41.3874, 2.1686)

    expect((west.solarNoonAt.getTime() - east.solarNoonAt.getTime()) / 60_000).toBeCloseTo(4, 2)
  })

  it('Given a non-finite coordinate, should still return usable instants rather than invalid Dates', () => {
    const events = solarEventsFor(new Date('2026-06-21T12:00:00Z'), Number.NaN, Number.NaN)

    expect(Number.isNaN(events.solarNoonAt.getTime())).toBe(false)
    expect(Number.isNaN(events.daylightMinutes)).toBe(false)
  })
})
