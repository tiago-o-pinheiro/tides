import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import {
  type LightMoon,
  type LightReflectionEntry,
  selectEcoNoticing,
} from './select-eco-noticing'

const NOW = new Date(2026, 2, 15, 12, 0, 0)
const DAY_MS = 86_400_000

const isoDaysAgo = (days: number): string =>
  new Date(NOW.getTime() - days * DAY_MS).toISOString()

const FULL_MOON: LightMoon = { phase: 'full', illumination: 1, waxing: false }
const NEUTRAL_MOON: LightMoon = {
  phase: 'waxingCrescent',
  illumination: 0.2,
  waxing: true,
}

let entrySequence = 0
const nextEntryId = (): string => `entry-${++entrySequence}`

const entry = (
  daysAgoValue: number,
  moodSlot: number | null,
  weather: Models.WeatherSnapshot | null = null,
): LightReflectionEntry => ({
  id: nextEntryId(),
  capturedAt: isoDaysAgo(daysAgoValue),
  intensity: 3,
  moodSlot,
  weather,
})

const run = (entries: LightReflectionEntry[], moon: LightMoon = NEUTRAL_MOON) =>
  selectEcoNoticing({ entries, moon, now: NOW })

describe('[selectEcoNoticing] recap-only firewall', () => {
  it('Given too few entries for a recap, even under a full moon, should stay silent (never invite)', () => {
    const result = run([entry(0, 2)], FULL_MOON)
    expect(result).toBeNull()
  })

  it('Given the newest entry is older than a week, should stay silent (gap silence)', () => {
    const entries = [
      entry(10, 4),
      entry(12, 1),
      entry(14, 1),
      entry(16, 2),
      entry(18, 0),
    ]
    expect(run(entries)).toBeNull()
  })

  it('Given no entries at all, should stay silent', () => {
    expect(run([])).toBeNull()
  })
})

describe('[selectEcoNoticing] catalog mapping', () => {
  it('Given today is the clear heaviest check-in, should map to notice.noticing.recap.heaviest-today with no weekdayIndex', () => {
    const result = run([entry(0, 4), entry(1, 1), entry(2, 1), entry(3, 2), entry(4, 0)])
    expect(result?.key).toBe('notice.noticing.recap.heaviest-today')
    expect(result?.weekdayIndex).toBeUndefined()
  })

  it('Given today is the clear lightest check-in, should map to notice.noticing.recap.lightest-today with no weekdayIndex', () => {
    const result = run([entry(0, 0), entry(1, 2), entry(2, 2), entry(3, 2), entry(4, 2)])
    expect(result?.key).toBe('notice.noticing.recap.lightest-today')
    expect(result?.weekdayIndex).toBeUndefined()
  })

  it('Given a clearly heaviest day, should map to notice.noticing.recap.heaviest-day with weekday', () => {
    const heaviest = entry(1, 4)
    const result = run([
      heaviest,
      entry(2, 1),
      entry(3, 1),
      entry(4, 2),
      entry(5, 0),
    ])
    expect(result?.key).toBe('notice.noticing.recap.heaviest-day')
    expect(result?.weekdayIndex).toBe(new Date(heaviest.capturedAt).getDay())
  })

  it('Given a clearly lightest day, should map to notice.noticing.recap.lightest-day with weekday', () => {
    const lightest = entry(1, 0)
    const result = run([
      lightest,
      entry(2, 2),
      entry(3, 2),
      entry(4, 2),
      entry(5, 2),
    ])
    expect(result?.key).toBe('notice.noticing.recap.lightest-day')
    expect(result?.weekdayIndex).toBe(new Date(lightest.capturedAt).getDay())
  })

  it('Given a low-variance window, should map to notice.noticing.recap.steadiest-stretch', () => {
    const result = run([
      entry(1, 1),
      entry(2, 1),
      entry(3, 2),
      entry(4, 2),
      entry(5, 1),
    ])
    expect(result?.key).toBe('notice.noticing.recap.steadiest-stretch')
  })

  it('Given a wide-swing week, should map varied-week to notice.noticing.recap.varied-range', () => {
    const result = run([
      entry(1, 0),
      entry(2, 4),
      entry(3, 0),
      entry(4, 4),
      entry(5, 2),
    ])
    expect(result?.key).toBe('notice.noticing.recap.varied-range')
  })

  it('Given a sustained heavier fortnight, should surface carrying-more', () => {
    const result = run([
      entry(1, 3),
      entry(2, 3),
      entry(3, 3),
      entry(8, 3),
      entry(10, 4),
      entry(16, 0),
      entry(19, 1),
      entry(22, 0),
      entry(25, 1),
    ])
    expect(result?.key).toBe('notice.noticing.recap.carrying-more')
  })

  it('Given only three heavier days against three lighter ones, should not surface carrying-more', () => {
    const result = run([
      entry(1, 3),
      entry(2, 3),
      entry(3, 3),
      entry(20, 0),
      entry(22, 0),
      entry(24, 1),
    ])
    expect(result).toBeNull()
  })

  it('Given an older heavier week and a lighter latest week, should not surface carrying-more', () => {
    const result = run([
      entry(1, 1),
      entry(2, 1),
      entry(3, 1),
      entry(8, 4),
      entry(9, 4),
      entry(10, 4),
      entry(11, 4),
      entry(12, 3),
      entry(16, 0),
      entry(19, 1),
      entry(22, 0),
      entry(25, 1),
    ])
    expect(result?.key).toBe('notice.noticing.recap.calmer-range')
  })

  it('Given a calm majority without other facts, should map to notice.noticing.recap.calmer-range', () => {
    const result = run([
      entry(1, 0),
      entry(2, 1),
      entry(3, 1),
      entry(4, 2),
      entry(5, 0),
      entry(6, 1),
    ])
    expect(result?.key).toBe('notice.noticing.recap.calmer-range')
  })

  it('Given a present user with no distinct pattern, should say nothing instead of counting visits', () => {
    const result = run([
      entry(1, 0),
      entry(2, 0),
      entry(3, 2),
      entry(4, 2),
      entry(5, 2),
    ])
    expect(result).toBeNull()
  })
})

describe('[selectEcoNoticing] determinism', () => {
  it('Given the same input twice, should return the same result both times (no rotation)', () => {
    const entries = [
      entry(1, 1),
      entry(2, 1),
      entry(3, 2),
      entry(4, 2),
      entry(5, 1),
    ]
    expect(run(entries)).toEqual(run(entries))
  })
})

describe('[selectEcoNoticing] when the matching conclusion stands the recap back', () => {
  const heavierFortnight = () => [
    entry(1, 3),
    entry(2, 3),
    entry(3, 3),
    entry(8, 3),
    entry(10, 4),
    entry(16, 0),
    entry(19, 1),
    entry(22, 0),
    entry(25, 1),
  ]

  it('Given a sustained heavier fortnight and no flag, should say carrying-more', () => {
    expect(run(heavierFortnight())?.key).toBe('notice.noticing.recap.carrying-more')
  })

  it('Given the flag, should not say it twice and should say nothing instead', () => {
    const result = selectEcoNoticing({
      entries: heavierFortnight(),
      moon: NEUTRAL_MOON,
      now: NOW,
      carryingMoreStandsBack: true,
    })

    expect(result).toBeNull()
  })
})
