import { describe, it, expect } from 'vitest'
import { reduceToSignedHalfCircle, sunMoonDelta } from './sun-moon-delta'

const SUN_MOON_OFFSETS = [0, 90, 180, 270] as const

const isCongruent = (reduced: number, raw: number): boolean => {
  const difference = reduced - raw
  return Math.abs(difference - Math.round(difference / 360) * 360) < 1e-9
}

describe('[reduceToSignedHalfCircle]', () => {
  it('Given the last-quarter geometry that the old pre-shift idiom flipped, should return +151 rather than -209', () => {
    const moonLongitude = 1
    const sunLongitude = 300
    const lastQuarterOffset = 270

    expect(
      reduceToSignedHalfCircle(moonLongitude - sunLongitude - lastQuarterOffset),
    ).toBe(151)
  })

  it.each(SUN_MOON_OFFSETS)(
    'Given every integer sun/moon pair at offset %i, should stay within [-180, 180) and stay congruent modulo 360',
    (offset) => {
      let outOfRange = 0
      let incongruent = 0
      for (let moonLongitude = 0; moonLongitude < 360; moonLongitude++) {
        for (let sunLongitude = 0; sunLongitude < 360; sunLongitude++) {
          const raw = moonLongitude - sunLongitude - offset
          const reduced = reduceToSignedHalfCircle(raw)
          if (reduced < -180 || reduced >= 180) outOfRange++
          if (!isCongruent(reduced, raw)) incongruent++
        }
      }
      expect(outOfRange).toBe(0)
      expect(incongruent).toBe(0)
    },
  )

  it('Given the wrap boundaries, should fold the half-open interval consistently', () => {
    expect(reduceToSignedHalfCircle(180)).toBe(-180)
    expect(reduceToSignedHalfCircle(-180)).toBe(-180)
    expect(reduceToSignedHalfCircle(179.5)).toBeCloseTo(179.5, 9)
    expect(reduceToSignedHalfCircle(360)).toBe(0)
    expect(reduceToSignedHalfCircle(-540)).toBe(-180)
  })
})

describe('[sunMoonDelta]', () => {
  it('Given the 2024-02-02 last quarter instant, should read near zero at the 270-degree offset', () => {
    const delta = sunMoonDelta(new Date('2024-02-02T23:18:00Z'), 270)

    expect(delta).not.toBeNull()
    expect(Math.abs(delta as number)).toBeLessThan(0.5)
  })

  it.each(SUN_MOON_OFFSETS)(
    'Given a month of six-hourly samples at offset %i, should never leave [-180, 180)',
    (offset) => {
      const start = Date.UTC(2026, 0, 1)
      const sixHours = 6 * 60 * 60 * 1000
      for (let step = 0; step < 4 * 31; step++) {
        const delta = sunMoonDelta(new Date(start + step * sixHours), offset)
        if (delta === null) continue
        expect(delta).toBeGreaterThanOrEqual(-180)
        expect(delta).toBeLessThan(180)
      }
    },
  )
})
