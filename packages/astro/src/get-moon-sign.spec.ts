import { describe, expect, it } from 'vitest'
import { getMoonSign } from './get-moon-sign'
import { getSky } from './get-sky'

const KNOWN_DATES = [
  '2026-06-19T03:00:00Z',
  '2026-01-15T12:00:00Z',
  '2024-07-04T18:00:00Z',
  '2020-12-21T00:00:00Z',
]

describe('[getMoonSign]', () => {
  it('Given a known date, should return the same capitalized label as getSky', () => {
    for (const iso of KNOWN_DATES) {
      const d = new Date(iso)
      expect(getMoonSign(d)).toBe(getSky(d).moon.sign)
    }
  })

  it('Given an invalid date, should return undefined', () => {
    expect(getMoonSign(new Date('not-a-date'))).toBeUndefined()
  })

  it('Given a dense sample across many years, should never disagree with getSky', () => {
    let mismatch = 0
    let total = 0
    for (let t = Date.UTC(2022, 0, 1); t < Date.UTC(2028, 0, 1); t += 12 * 3600 * 1000) {
      const d = new Date(t)
      total++
      if (getMoonSign(d) !== getSky(d).moon.sign) mismatch++
    }
    expect(total).toBeGreaterThan(4000)
    expect(mismatch).toBe(0)
  }, 30000)

  it('Given a date within the cusp guard band, should escalate to getSky and match it', () => {
    let checked = 0
    for (let t = Date.UTC(2024, 0, 1); t < Date.UTC(2025, 0, 1) && checked < 5; t += 3600 * 1000) {
      const d = new Date(t)
      const lon = getSky(d).moon.lon
      if (lon === undefined) continue
      const within = ((lon % 30) + 30) % 30
      const distance = Math.min(within, 30 - within)
      if (distance <= 0.1) {
        expect(getMoonSign(d)).toBe(getSky(d).moon.sign)
        checked++
      }
    }
    expect(checked).toBeGreaterThan(0)
  })
})
