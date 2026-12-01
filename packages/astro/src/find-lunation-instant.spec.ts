import { describe, it, expect } from 'vitest'
import { findLunationInstant, findNearestSyzygy } from './find-lunation-instant'

const TOLERANCE_MS = 30 * 60 * 1000

const minutesBetween = (a: Date, b: Date): number =>
  Math.abs(a.getTime() - b.getTime()) / (60 * 1000)

describe('[findLunationInstant]', () => {
  it('Given an anchor near the 2024-01-11 new moon, should return a timestamp within ~30 minutes of 11:57 UTC', () => {
    const anchor = new Date('2024-01-11T08:00:00Z')
    const result = findLunationInstant(anchor, 'new-moon')
    expect(result).not.toBeNull()
    const expected = new Date('2024-01-11T11:57:00Z')
    const computed = new Date(result as string)
    expect(Math.abs(computed.getTime() - expected.getTime())).toBeLessThanOrEqual(TOLERANCE_MS)
  })

  it('Given an anchor near the 2024-01-25 full moon, should return a timestamp within ~30 minutes of 17:54 UTC', () => {
    const anchor = new Date('2024-01-25T12:00:00Z')
    const result = findLunationInstant(anchor, 'full-moon')
    expect(result).not.toBeNull()
    const expected = new Date('2024-01-25T17:54:00Z')
    const computed = new Date(result as string)
    expect(Math.abs(computed.getTime() - expected.getTime())).toBeLessThanOrEqual(TOLERANCE_MS)
  })

  it('Given an anchor where the lunation has just passed (late in the band), should still bracket the recent peak', () => {
    const anchor = new Date('2024-01-12T10:00:00Z')
    const result = findLunationInstant(anchor, 'new-moon')
    expect(result).not.toBeNull()
    const expected = new Date('2024-01-11T11:57:00Z')
    const computed = new Date(result as string)
    expect(minutesBetween(computed, expected)).toBeLessThanOrEqual(35)
  })

  it('Given an anchor far from any syzygy, should return null (no zero-crossing within the ±36-hour window)', () => {
    const anchor = new Date('2024-01-18T00:00:00Z')
    const newMoonResult = findLunationInstant(anchor, 'new-moon')
    const fullMoonResult = findLunationInstant(anchor, 'full-moon')
    expect(newMoonResult).toBeNull()
    expect(fullMoonResult).toBeNull()
  })

  it('Given an anchor near the 2024-01-18 first quarter, should return a timestamp within ~30 minutes of 03:53 UTC', () => {
    const anchor = new Date('2024-01-18T00:00:00Z')
    const result = findLunationInstant(anchor, 'first-quarter')
    expect(result).not.toBeNull()
    const expected = new Date('2024-01-18T03:53:00Z')
    const computed = new Date(result as string)
    expect(minutesBetween(computed, expected)).toBeLessThanOrEqual(30)
  })

  it('Given an anchor near the 2024-02-02 last quarter, should return a timestamp within ~30 minutes of 23:18 UTC', () => {
    const anchor = new Date('2024-02-02T18:00:00Z')
    const result = findLunationInstant(anchor, 'last-quarter')
    expect(result).not.toBeNull()
    const expected = new Date('2024-02-02T23:18:00Z')
    const computed = new Date(result as string)
    expect(minutesBetween(computed, expected)).toBeLessThanOrEqual(30)
  })

  it('Given a quarter offset far from any quarter, should return null', () => {
    const anchor = new Date('2024-01-11T08:00:00Z')
    expect(findLunationInstant(anchor, 'first-quarter')).toBeNull()
    expect(findLunationInstant(anchor, 'last-quarter')).toBeNull()
  })
})

describe('[findNearestSyzygy]', () => {
  const NEW_MOON_TOLERANCE_MS = 45 * 60 * 1000
  const EXACT_NEW_MOON = new Date('2026-08-12T17:37:58.125Z')
  const EXACT_FULL_MOON = new Date('2026-08-28T04:20:09.375Z')
  const DAY_MS = 24 * 60 * 60 * 1000

  it.each([-8, -7, -2, -0.5, 0, 0.5, 2, 7, 8])(
    'Given an anchor %s days from the 2026-08-12 new moon, should resolve the same exact instant',
    (offsetDays) => {
      const anchor = new Date(EXACT_NEW_MOON.getTime() + offsetDays * DAY_MS)
      const result = findNearestSyzygy(anchor, 'new-moon')
      expect(result).not.toBeNull()
      const computed = new Date(result as string)
      expect(Math.abs(computed.getTime() - EXACT_NEW_MOON.getTime())).toBeLessThanOrEqual(
        NEW_MOON_TOLERANCE_MS,
      )
    },
  )

  it('Given an anchor 8 days after the 2026-08-12 new moon, should resolve the nearest full moon from the other direction too', () => {
    const anchor = new Date(EXACT_FULL_MOON.getTime() - 6 * DAY_MS)
    const result = findNearestSyzygy(anchor, 'full-moon')
    expect(result).not.toBeNull()
    const computed = new Date(result as string)
    expect(Math.abs(computed.getTime() - EXACT_FULL_MOON.getTime())).toBeLessThanOrEqual(
      NEW_MOON_TOLERANCE_MS,
    )
  })

  it('Given an anchor exactly at the syzygy, should still resolve to itself rather than drift to a neighbour', () => {
    const result = findNearestSyzygy(EXACT_NEW_MOON, 'new-moon')
    expect(result).not.toBeNull()
    const computed = new Date(result as string)
    expect(Math.abs(computed.getTime() - EXACT_NEW_MOON.getTime())).toBeLessThanOrEqual(
      NEW_MOON_TOLERANCE_MS,
    )
  })
})
