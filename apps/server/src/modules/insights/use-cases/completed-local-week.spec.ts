import { describe, it, expect } from 'vitest'
import { completedLocalWeek } from './_local-week'

const MADRID = { lat: 40.4168, lng: -3.7038 }
const NEW_YORK = { lat: 40.7128, lng: -74.006 }

describe('[completedLocalWeek] positive-offset tz (Europe/Madrid, +2 summer)', () => {
  const now = new Date('2026-07-01T07:00:00.000Z')

  it('Given now = local Wed 2026-07-01, should return the completed Mon 06-22 → Sun 06-28 week in local civil dates', () => {
    const { windowKey, weekStartIso, weekEndIso } = completedLocalWeek(
      now,
      MADRID.lat,
      MADRID.lng,
    )
    expect(windowKey).toBe('2026-06-22')
    expect(weekStartIso).toBe('2026-06-22')
    expect(weekEndIso).toBe('2026-06-29')
  })

  it('Given the same now, should return boundary instants at local-Monday midnight (= 22:00Z the prior day)', () => {
    const { weekStart, weekEnd } = completedLocalWeek(now, MADRID.lat, MADRID.lng)
    expect(weekStart.toISOString()).toBe('2026-06-21T22:00:00.000Z')
    expect(weekEnd.toISOString()).toBe('2026-06-28T22:00:00.000Z')
  })

  it('Given a real Monday-morning entry at 2026-06-22T09:11Z, should fall inside [weekStart, weekEnd)', () => {
    const { weekStart, weekEnd } = completedLocalWeek(now, MADRID.lat, MADRID.lng)
    const entry = new Date('2026-06-22T09:11:00.000Z')
    expect(entry.getTime()).toBeGreaterThanOrEqual(weekStart.getTime())
    expect(entry.getTime()).toBeLessThan(weekEnd.getTime())
  })
})

describe('[completedLocalWeek] negative-offset tz (America/New_York)', () => {
  it('Given now = local Wed 2026-07-01 12:00 (16:00Z, EDT -4), should return the same completed week with local-midnight boundaries', () => {
    const now = new Date('2026-07-01T16:00:00.000Z')
    const { windowKey, weekStartIso, weekEndIso, weekStart, weekEnd } =
      completedLocalWeek(now, NEW_YORK.lat, NEW_YORK.lng)
    expect(windowKey).toBe('2026-06-22')
    expect(weekStartIso).toBe('2026-06-22')
    expect(weekEndIso).toBe('2026-06-29')
    expect(weekStart.toISOString()).toBe('2026-06-22T04:00:00.000Z')
    expect(weekEnd.toISOString()).toBe('2026-06-29T04:00:00.000Z')
  })

  it('Given now just after local midnight Wed (2026-07-01T04:30Z), should still resolve the local Wednesday civil week', () => {
    const now = new Date('2026-07-01T04:30:00.000Z')
    const { windowKey } = completedLocalWeek(now, NEW_YORK.lat, NEW_YORK.lng)
    expect(windowKey).toBe('2026-06-22')
  })
})

describe('[completedLocalWeek] null-lat/lng UTC fallback', () => {
  it('Given null location on a UTC Wednesday, should compute the completed week in UTC', () => {
    const now = new Date('2026-07-01T13:45:00.000Z')
    const { windowKey, weekStartIso, weekEndIso, weekStart, weekEnd } =
      completedLocalWeek(now, null, null)
    expect(windowKey).toBe('2026-06-22')
    expect(weekStartIso).toBe('2026-06-22')
    expect(weekEndIso).toBe('2026-06-29')
    expect(weekStart.toISOString()).toBe('2026-06-22T00:00:00.000Z')
    expect(weekEnd.toISOString()).toBe('2026-06-29T00:00:00.000Z')
  })

  it('Given a UTC Monday-morning entry at 2026-06-22T09:11Z, should fall inside the UTC-fallback window', () => {
    const now = new Date('2026-07-01T13:45:00.000Z')
    const { weekStart, weekEnd } = completedLocalWeek(now, null, null)
    const entry = new Date('2026-06-22T09:11:00.000Z')
    expect(entry.getTime()).toBeGreaterThanOrEqual(weekStart.getTime())
    expect(entry.getTime()).toBeLessThan(weekEnd.getTime())
  })
})

describe('[completedLocalWeek] null lat/lng with a client-reported zone fallback', () => {
  it('Given no saved location but a client zone (America/New_York), should compute the completed week in that zone rather than UTC', () => {
    const now = new Date('2026-07-01T04:30:00.000Z')
    const { windowKey, weekStart, weekEnd } = completedLocalWeek(
      now,
      null,
      null,
      'America/New_York',
    )
    expect(windowKey).toBe('2026-06-22')
    expect(weekStart.toISOString()).toBe('2026-06-22T04:00:00.000Z')
    expect(weekEnd.toISOString()).toBe('2026-06-29T04:00:00.000Z')
  })

  it('Given a saved lat/lng AND a client zone, should ignore the client zone entirely', () => {
    const now = new Date('2026-07-01T07:00:00.000Z')
    const withZone = completedLocalWeek(now, MADRID.lat, MADRID.lng, 'America/New_York')
    const withoutZone = completedLocalWeek(now, MADRID.lat, MADRID.lng)
    expect(withZone.windowKey).toBe(withoutZone.windowKey)
    expect(withZone.weekStart.toISOString()).toBe(withoutZone.weekStart.toISOString())
  })
})
