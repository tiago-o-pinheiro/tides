import { describe, expect, it } from 'vitest'
import { solarEventsFor } from './solar-events'
import { sunAltitudeDeg, sunLightBucket, type SunLightBucket } from './sun-light-bucket'

type City = 'barcelona' | 'saoPaulo' | 'manaus' | 'oslo' | 'tromso'

const COORDS: Record<City, { latitude: number; longitude: number }> = {
  barcelona: { latitude: 41.3874, longitude: 2.1686 },
  saoPaulo: { latitude: -23.5505, longitude: -46.6333 },
  manaus: { latitude: -3.119, longitude: -60.0217 },
  oslo: { latitude: 59.9139, longitude: 10.7522 },
  tromso: { latitude: 69.6492, longitude: 18.9553 },
}

const ALTITUDE_TOLERANCE_DEG = 0.05

type Fixture = readonly [City, string, number, SunLightBucket]

const FIXTURES: readonly Fixture[] = [
  ['barcelona', '2026-06-21T03:41Z', -6.44, 'dark'],
  ['barcelona', '2026-06-21T03:47Z', -5.56, 'dawn'],
  ['barcelona', '2026-06-21T04:58Z', 5.69, 'dawn'],
  ['barcelona', '2026-06-21T05:02Z', 6.36, 'full-light'],
  ['barcelona', '2026-06-21T18:44Z', 6.41, 'full-light'],
  ['barcelona', '2026-06-21T18:49Z', 5.57, 'dusk'],
  ['barcelona', '2026-06-21T20:00Z', -5.67, 'dusk'],
  ['barcelona', '2026-06-21T20:05Z', -6.4, 'dark'],
  ['barcelona', '2026-12-21T06:40Z', -6.42, 'dark'],
  ['barcelona', '2026-12-21T06:45Z', -5.58, 'dawn'],
  ['barcelona', '2026-12-21T07:56Z', 5.65, 'dawn'],
  ['barcelona', '2026-12-21T08:01Z', 6.38, 'full-light'],
  ['barcelona', '2026-12-21T15:38Z', 6.35, 'full-light'],
  ['barcelona', '2026-12-21T15:43Z', 5.62, 'dusk'],
  ['barcelona', '2026-12-21T16:54Z', -5.62, 'dusk'],
  ['barcelona', '2026-12-21T16:59Z', -6.46, 'dark'],
  ['saoPaulo', '2026-06-21T09:21Z', -6.46, 'dark'],
  ['saoPaulo', '2026-06-21T09:25Z', -5.61, 'dawn'],
  ['saoPaulo', '2026-06-21T10:19Z', 5.52, 'dawn'],
  ['saoPaulo', '2026-06-21T10:23Z', 6.33, 'full-light'],
  ['saoPaulo', '2026-06-21T19:53Z', 6.48, 'full-light'],
  ['saoPaulo', '2026-06-21T19:57Z', 5.68, 'dusk'],
  ['saoPaulo', '2026-06-21T20:52Z', -5.67, 'dusk'],
  ['saoPaulo', '2026-06-21T20:56Z', -6.51, 'dark'],
  ['saoPaulo', '2026-12-21T07:50Z', -6.3, 'dark'],
  ['saoPaulo', '2026-12-21T07:54Z', -5.5, 'dawn'],
  ['saoPaulo', '2026-12-21T08:48Z', 5.64, 'dawn'],
  ['saoPaulo', '2026-12-21T08:52Z', 6.48, 'full-light'],
  ['saoPaulo', '2026-12-21T21:18Z', 6.34, 'full-light'],
  ['saoPaulo', '2026-12-21T21:22Z', 5.5, 'dusk'],
  ['saoPaulo', '2026-12-21T22:16Z', -5.64, 'dusk'],
  ['saoPaulo', '2026-12-21T22:20Z', -6.44, 'dark'],
  ['saoPaulo', '2026-12-22T02:00Z', -40.44, 'dark'],
  ['manaus', '2026-06-21T09:39Z', -6.49, 'dark'],
  ['manaus', '2026-06-21T09:43Z', -5.57, 'dawn'],
  ['manaus', '2026-06-21T10:32Z', 5.64, 'dawn'],
  ['manaus', '2026-06-21T10:35Z', 6.33, 'full-light'],
  ['manaus', '2026-06-21T21:28Z', 6.53, 'full-light'],
  ['manaus', '2026-06-21T21:32Z', 5.62, 'dusk'],
  ['manaus', '2026-06-21T22:21Z', -5.6, 'dusk'],
  ['manaus', '2026-06-21T22:25Z', -6.52, 'dark'],
  ['manaus', '2026-06-22T00:30Z', -34.96, 'dark'],
  ['manaus', '2026-12-21T09:25Z', -6.33, 'dark'],
  ['manaus', '2026-12-21T09:28Z', -5.65, 'dawn'],
  ['manaus', '2026-12-21T10:17Z', 5.57, 'dawn'],
  ['manaus', '2026-12-21T10:21Z', 6.48, 'full-light'],
  ['manaus', '2026-12-21T21:36Z', 6.36, 'full-light'],
  ['manaus', '2026-12-21T21:39Z', 5.67, 'dusk'],
  ['manaus', '2026-12-21T22:28Z', -5.54, 'dusk'],
  ['manaus', '2026-12-21T22:32Z', -6.45, 'dark'],
  ['oslo', '2026-06-20T23:18Z', -6.65, 'dark'],
  ['oslo', '2026-06-20T23:56Z', -6.3, 'dark'],
  ['oslo', '2026-06-21T00:21Z', -5.68, 'dawn'],
  ['oslo', '2026-06-21T03:10Z', 5.69, 'dawn'],
  ['oslo', '2026-06-21T03:17Z', 6.38, 'full-light'],
  ['oslo', '2026-06-21T19:21Z', 6.34, 'full-light'],
  ['oslo', '2026-06-21T19:28Z', 5.65, 'dusk'],
  ['oslo', '2026-06-21T22:17Z', -5.69, 'dusk'],
  ['oslo', '2026-06-21T22:42Z', -6.31, 'dark'],
  ['oslo', '2026-06-21T23:00Z', -6.56, 'dark'],
  ['oslo', '2026-12-21T07:17Z', -6.35, 'dark'],
  ['oslo', '2026-12-21T07:24Z', -5.66, 'dawn'],
  ['oslo', '2026-12-21T10:13Z', 5.68, 'dawn'],
  ['oslo', '2026-12-21T10:38Z', 6.3, 'full-light'],
  ['oslo', '2026-12-21T11:14Z', 6.65, 'full-light'],
  ['oslo', '2026-12-21T11:52Z', 6.3, 'full-light'],
  ['oslo', '2026-12-21T12:17Z', 5.68, 'dusk'],
  ['oslo', '2026-12-21T15:06Z', -5.66, 'dusk'],
  ['oslo', '2026-12-21T15:13Z', -6.35, 'dark'],
  ['tromso', '2026-06-21T00:49Z', 5.67, 'dawn'],
  ['tromso', '2026-06-21T01:04Z', 6.32, 'full-light'],
  ['tromso', '2026-06-21T10:46Z', 43.79, 'full-light'],
  ['tromso', '2026-06-21T20:28Z', 6.31, 'full-light'],
  ['tromso', '2026-06-21T20:43Z', 5.66, 'dusk'],
  ['tromso', '2026-06-21T22:30Z', 3.13, 'dusk'],
  ['tromso', '2026-06-21T23:00Z', 3.12, 'dawn'],
  ['tromso', '2026-12-21T08:24Z', -6.32, 'dark'],
  ['tromso', '2026-12-21T08:39Z', -5.67, 'dawn'],
  ['tromso', '2026-12-21T10:30Z', -3.11, 'dawn'],
  ['tromso', '2026-12-21T11:00Z', -3.14, 'dusk'],
  ['tromso', '2026-12-21T12:46Z', -5.7, 'dusk'],
  ['tromso', '2026-12-21T13:00Z', -6.3, 'dark'],
  ['tromso', '2026-12-21T22:42Z', -43.79, 'dark'],
]

const instantOf = (minuteIso: string): Date => new Date(minuteIso.replace('Z', ':00Z'))

const SWEEP_DAYS = [
  '2026-03-20T00:00:00Z',
  '2026-06-21T00:00:00Z',
  '2026-09-23T00:00:00Z',
  '2026-12-21T00:00:00Z',
] as const
const SWEEP_STEP_MS = 10 * 60_000
const SWEEP_SPAN_MS = 2 * 86_400_000

const sweepInstants = (): Date[] =>
  SWEEP_DAYS.flatMap((day) => {
    const start = new Date(day).getTime() - SWEEP_SPAN_MS / 4
    return Array.from(
      { length: SWEEP_SPAN_MS / SWEEP_STEP_MS },
      (_, index) => new Date(start + index * SWEEP_STEP_MS),
    )
  })

const ALLOWED_TRANSITIONS = new Set([
  'dark>dawn',
  'dawn>full-light',
  'full-light>dusk',
  'dusk>dark',
  'dawn>dusk',
  'dusk>dawn',
])

describe('[sunLightBucket] reference fixtures', () => {
  it.each(FIXTURES)(
    'Given %s at %s, should sit within the reference altitude %f and read %s',
    (city, minuteIso, referenceAltitude, expected) => {
      const { latitude, longitude } = COORDS[city]
      const at = instantOf(minuteIso)

      expect(Math.abs((sunAltitudeDeg(at, latitude, longitude) ?? NaN) - referenceAltitude)).toBeLessThanOrEqual(
        ALTITUDE_TOLERANCE_DEG,
      )
      expect(sunLightBucket(at, latitude, longitude)).toBe(expected)
    },
  )
})

describe('[sunLightBucket] invariants across both solstices and both equinoxes', () => {
  for (const city of Object.keys(COORDS) as City[]) {
    const { latitude, longitude } = COORDS[city]
    const samples = sweepInstants().map((at) => ({
      at,
      bucket: sunLightBucket(at, latitude, longitude),
    }))

    it(`Given ${city}, should classify every valid instant`, () => {
      expect(samples.filter(({ bucket }) => bucket === null)).toEqual([])
    })

    it(`Given ${city}, should only read full light while the Sun is up and dark while it is down`, () => {
      const contradictions = samples.flatMap(({ at, bucket }) => {
        const events = solarEventsFor(at, latitude, longitude)
        const sunUp =
          events.polar === 'midnight-sun' ||
          (events.sunriseAt !== null &&
            events.sunsetAt !== null &&
            at.getTime() >= events.sunriseAt.getTime() &&
            at.getTime() <= events.sunsetAt.getTime())
        if (bucket === 'full-light' && !sunUp) return [`${at.toISOString()} full-light below the horizon`]
        if (bucket === 'dark' && sunUp) return [`${at.toISOString()} dark above the horizon`]
        return []
      })

      expect(contradictions).toEqual([])
    })

    it(`Given ${city}, should only ever step dark, dawn, full light, dusk in that cyclic order`, () => {
      const illegal = samples.flatMap((sample, index) => {
        const previous = samples[index - 1]
        if (previous === undefined || previous.bucket === sample.bucket) return []
        if (sample.at.getTime() - previous.at.getTime() !== SWEEP_STEP_MS) return []
        const transition = `${previous.bucket}>${sample.bucket}`
        return ALLOWED_TRANSITIONS.has(transition) ? [] : [`${sample.at.toISOString()} ${transition}`]
      })

      expect(illegal).toEqual([])
    })
  }

  it('Given an ordinary latitude, should never shortcut the band through solar noon or midnight', () => {
    const { latitude, longitude } = COORDS.barcelona
    const shortcuts = sweepInstants().flatMap((at, index, all) => {
      const previous = all[index - 1]
      if (previous === undefined) return []
      const from = sunLightBucket(previous, latitude, longitude)
      const to = sunLightBucket(at, latitude, longitude)
      return (from === 'dawn' && to === 'dusk') || (from === 'dusk' && to === 'dawn') ? [at.toISOString()] : []
    })

    expect(shortcuts).toEqual([])
  })

  it('Given a polar night whose noon stays inside the band, should step from dawn to dusk at solar noon', () => {
    const { latitude, longitude } = COORDS.tromso
    const beforeNoon = sunLightBucket(new Date('2026-12-21T10:40:00Z'), latitude, longitude)
    const afterNoon = sunLightBucket(new Date('2026-12-21T10:50:00Z'), latitude, longitude)

    expect([beforeNoon, afterNoon]).toEqual(['dawn', 'dusk'])
  })
})

describe('[sunLightBucket] inputs no sky can be computed for', () => {
  const { latitude, longitude } = COORDS.barcelona
  const at = new Date('2026-06-21T12:00:00Z')

  it('Given a NaN latitude, should return null rather than a confident equatorial bucket', () => {
    expect(sunLightBucket(at, Number.NaN, longitude)).toBeNull()
    expect(sunAltitudeDeg(at, Number.NaN, longitude)).toBeNull()
  })

  it('Given a NaN longitude, should return null', () => {
    expect(sunLightBucket(at, latitude, Number.NaN)).toBeNull()
  })

  it('Given an invalid date, should return null', () => {
    expect(sunLightBucket(new Date(Number.NaN), latitude, longitude)).toBeNull()
  })

  it('Given a latitude past the pole, should return null', () => {
    expect(sunLightBucket(at, 91, longitude)).toBeNull()
    expect(sunLightBucket(at, -91, longitude)).toBeNull()
  })

  it('Given the exact pole, where rising and setting are undefined, should return null', () => {
    expect(sunLightBucket(at, 90, longitude)).toBeNull()
    expect(sunLightBucket(at, -90, longitude)).toBeNull()
  })

  it('Given a longitude outside ±180, should normalise it rather than reject it', () => {
    expect(sunLightBucket(at, latitude, longitude + 360)).toBe(sunLightBucket(at, latitude, longitude))
    expect(sunAltitudeDeg(at, latitude, longitude - 360)).toBeCloseTo(
      sunAltitudeDeg(at, latitude, longitude) ?? NaN,
      10,
    )
  })
})
