import { describe, expect, it } from 'vitest'
import { getTransitSnapshot } from './get-transit-snapshot'
import { getSky } from './get-sky'

const ZODIAC_ORDER = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
] as const

const absLongitude = (sign: string, degreeInSign: number): number => {
  const idx = ZODIAC_ORDER.findIndex((s) => s === sign)
  expect(idx).toBeGreaterThanOrEqual(0)
  return idx * 30 + degreeInSign
}

const angularDistance = (a: number, b: number): number => {
  const d = Math.abs(a - b) % 360
  return d > 180 ? 360 - d : d
}

// External almanac truth (same fixture family as find-lunation-instant.spec):
// new moon 2024-01-11 11:57 UTC. A tz-skewed instant (the old lat/lng-driven
// Origin bug) shifts the Moon ~0.55°/h, so a ±2-3h skew puts Sun–Moon
// elongation at 1°+ here — this is the assertion that would have caught it.
const NEW_MOON_UTC = new Date('2024-01-11T11:57:00Z')

describe('[getTransitSnapshot] location-independent UTC instant', () => {
  it('Given the functions no longer accept coords, should expose single-argument signatures', () => {
    expect(getTransitSnapshot.length).toBe(1)
    expect(getSky.length).toBe(1)
  })

  it('Given a known new-moon UTC instant, should place Sun and Moon within 0.5° of each other', () => {
    const snap = getTransitSnapshot(NEW_MOON_UTC)
    expect(snap).not.toBeNull()
    const sun = snap!.positions.sun!
    const moon = snap!.positions.moon!
    const elongation = angularDistance(
      absLongitude(sun.sign, sun.degree),
      absLongitude(moon.sign, moon.degree),
    )
    expect(elongation).toBeLessThanOrEqual(0.5)
  })

  it('Given the same instant, should produce identical output on repeated calls', () => {
    const first = getTransitSnapshot(new Date('2026-05-15T18:41:00Z'))
    const second = getTransitSnapshot(new Date('2026-05-15T18:41:00Z'))
    expect(JSON.stringify(first)).toBe(JSON.stringify(second))
  })

  it('Given the same instant, should agree with getSky on the Moon sign and longitude', () => {
    const date = new Date('2026-05-15T18:41:00Z')
    const snap = getTransitSnapshot(date)
    const sky = getSky(date)
    const moon = snap!.positions.moon!
    expect(sky.moon.sign).toBe(moon.sign)
    expect(
      angularDistance(sky.moon.lon!, absLongitude(moon.sign, moon.degree)),
    ).toBeLessThanOrEqual(0.01)
  })
})
