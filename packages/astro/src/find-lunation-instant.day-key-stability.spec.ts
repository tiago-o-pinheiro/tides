import { describe, it, expect } from 'vitest'
import { findLunationInstant, type SyzygyEventType } from './find-lunation-instant'
import { getTransitSnapshot } from './get-transit-snapshot'
import { absLongitudeFromSky } from './detect-station'
import { reduceToSignedHalfCircle } from './sun-moon-delta'
import { localDayKeyOf } from './local-civil-day'
import { SYNODIC_MONTH_DAYS } from './moon-phase'

const ONE_HOUR_MS = 60 * 60 * 1000
const ONE_MINUTE_MS = 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

const REFERENCE_SUN_MOON_OFFSETS: Record<SyzygyEventType, number> = {
  'new-moon': 0,
  'full-moon': 180,
  'first-quarter': 90,
  'last-quarter': 270,
}

const REFERENCE_COARSE_HALF_WINDOW_HOURS = 36
const REFERENCE_COARSE_PRECHECK_MAX_DEG = 26

type ReferenceBracket = { loTime: number; loValue: number; hiTime: number; hiValue: number }

/**
 * A snapshot of the pre-change `sunMoonDelta` + `findLunationInstant` (the
 * Horoscope-backed longitude and the hourly linear scan, both replaced by
 * this change) kept only here, so the day-key regression below can compare
 * the fast path against ground truth that is not itself the code under test.
 */
const referenceSunMoonDelta = (at: Date, offsetDeg: number): number | null => {
  const snap = getTransitSnapshot(at)
  const sun = snap?.positions.sun
  const moon = snap?.positions.moon
  if (!sun || !moon) return null
  const sunLon = absLongitudeFromSky(sun.sign, sun.degree)
  const moonLon = absLongitudeFromSky(moon.sign, moon.degree)
  if (sunLon === null || moonLon === null) return null
  return reduceToSignedHalfCircle(moonLon - sunLon - offsetDeg)
}

const referenceIsRealCrossing = (previousValue: number, currentValue: number): boolean =>
  previousValue * currentValue < 0 && Math.abs(previousValue - currentValue) < 180

const referenceRefineBracket = (bracket: ReferenceBracket, offset: number): string => {
  let refined = bracket
  while (refined.hiTime - refined.loTime > ONE_MINUTE_MS) {
    const midTime = refined.loTime + Math.floor((refined.hiTime - refined.loTime) / 2)
    const midValue = referenceSunMoonDelta(new Date(midTime), offset)
    if (midValue === null) return new Date(midTime).toISOString()
    refined =
      midValue * refined.loValue < 0
        ? { loTime: refined.loTime, loValue: refined.loValue, hiTime: midTime, hiValue: midValue }
        : { loTime: midTime, loValue: midValue, hiTime: refined.hiTime, hiValue: refined.hiValue }
  }
  return new Date(refined.loTime + Math.floor((refined.hiTime - refined.loTime) / 2)).toISOString()
}

const referenceFindLunationInstant = (anchor: Date, event: SyzygyEventType): string | null => {
  const offset = REFERENCE_SUN_MOON_OFFSETS[event]
  const anchorDelta = referenceSunMoonDelta(anchor, offset)
  if (anchorDelta === null) return null
  if (Math.abs(anchorDelta) > REFERENCE_COARSE_PRECHECK_MAX_DEG) return null

  let previousTime = anchor.getTime() - REFERENCE_COARSE_HALF_WINDOW_HOURS * ONE_HOUR_MS
  let previousValue = referenceSunMoonDelta(new Date(previousTime), offset)
  if (previousValue === null) return null

  let bracket: ReferenceBracket | null = null
  for (let step = 1; step <= REFERENCE_COARSE_HALF_WINDOW_HOURS * 2; step++) {
    const currentTime = anchor.getTime() + (step - REFERENCE_COARSE_HALF_WINDOW_HOURS) * ONE_HOUR_MS
    const currentValue = referenceSunMoonDelta(new Date(currentTime), offset)
    if (currentValue === null) return null
    if (referenceIsRealCrossing(previousValue, currentValue)) {
      bracket = { loTime: previousTime, loValue: previousValue, hiTime: currentTime, hiValue: currentValue }
      break
    }
    previousTime = currentTime
    previousValue = currentValue
  }
  if (bracket === null) return null
  return referenceRefineBracket(bracket, offset)
}

const STATION_SEQUENCE: readonly SyzygyEventType[] = ['new-moon', 'first-quarter', 'full-moon', 'last-quarter']
const QUARTER_SYNODIC_DAYS = SYNODIC_MONTH_DAYS / 4
const STATIONS_IN_HALF_YEAR = Math.ceil(182.5 / QUARTER_SYNODIC_DAYS)
const EXACT_NEW_MOON = new Date('2026-08-12T17:37:58.125Z')

// The abridged series' worst measured disagreement is ~4.2 minutes of clock
// time (sun-moon-longitude.spec.ts). Two independent day-key sources can
// legitimately disagree only when the true instant sits within that margin
// of UTC midnight; MAX_CLOCK_DIVERGENCE_MINUTES catches anything larger as a
// real regression rather than a boundary artifact.
const MAX_CLOCK_DIVERGENCE_MINUTES = 10
const MAX_MIDNIGHT_PROXIMITY_MINUTES = 10

const minutesBetween = (a: Date, b: Date): number => Math.abs(a.getTime() - b.getTime()) / ONE_MINUTE_MS

const minutesFromUtcMidnight = (at: Date): number => {
  const minuteOfDay = at.getUTCHours() * 60 + at.getUTCMinutes() + at.getUTCSeconds() / 60
  return Math.min(minuteOfDay, 1440 - minuteOfDay)
}

type StationComparison = {
  index: number
  event: SyzygyEventType
  oldInstant: Date
  newInstant: Date
  oldDayKey: string
  newDayKey: string
}

const walkStations = (direction: 1 | -1): StationComparison[] => {
  const comparisons: StationComparison[] = []
  let oldAnchor = EXACT_NEW_MOON
  let newAnchor = EXACT_NEW_MOON

  for (let i = 0; i < STATIONS_IN_HALF_YEAR; i++) {
    const sequenceIndex = (((i * direction) % STATION_SEQUENCE.length) + STATION_SEQUENCE.length) % STATION_SEQUENCE.length
    const event = STATION_SEQUENCE[sequenceIndex]!
    const seedOffsetMs = i === 0 ? 0 : direction * QUARTER_SYNODIC_DAYS * DAY_MS

    const oldResult = referenceFindLunationInstant(new Date(oldAnchor.getTime() + seedOffsetMs), event)
    const newResult = findLunationInstant(new Date(newAnchor.getTime() + seedOffsetMs), event)

    expect(oldResult, `reference algorithm returned null at station ${i} (${event}, direction ${direction})`).not.toBeNull()
    expect(newResult, `fast path returned null at station ${i} (${event}, direction ${direction})`).not.toBeNull()

    const oldInstant = new Date(oldResult as string)
    const newInstant = new Date(newResult as string)
    comparisons.push({
      index: i,
      event,
      oldInstant,
      newInstant,
      oldDayKey: localDayKeyOf(oldInstant, 'UTC'),
      newDayKey: localDayKeyOf(newInstant, 'UTC'),
    })

    oldAnchor = oldInstant
    newAnchor = newInstant
  }

  return comparisons
}

describe('[findLunationInstant] day-key stability against the pre-change algorithm', () => {
  it(
    'Given a year of real stations chained forward and backward from a known new moon, the fast path should never diverge from the reference instant by more than the reviewed clock tolerance, and any day-key flip must sit within that tolerance of UTC midnight',
    () => {
      const stations = [...walkStations(-1).reverse(), ...walkStations(1)]

      for (const station of stations) {
        const divergenceMinutes = minutesBetween(station.oldInstant, station.newInstant)
        expect(
          divergenceMinutes,
          `station ${station.event} at ${station.oldInstant.toISOString()} diverged by ${divergenceMinutes.toFixed(2)} minutes`,
        ).toBeLessThanOrEqual(MAX_CLOCK_DIVERGENCE_MINUTES)

        if (station.oldDayKey !== station.newDayKey) {
          expect(
            minutesFromUtcMidnight(station.oldInstant),
            `day-key flip at ${station.oldInstant.toISOString()} is not near UTC midnight`,
          ).toBeLessThanOrEqual(MAX_MIDNIGHT_PROXIMITY_MINUTES)
        }
      }
    },
    20_000,
  )
})
