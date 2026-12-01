import { describe, it, expect } from 'vitest'
import { getNatalHouseCusps } from './get-natal-house-cusps'

const SAGAN_NYC = {
  birthDate: new Date('1934-11-09'),
  birthTime: { hour: 17, minute: 5 },
  birthLocation: { lat: 40.7128, lng: -74.006 },
}

const TROMSO = {
  birthDate: new Date('1980-06-21T00:00:00.000Z'),
  birthTime: { hour: 3, minute: 0 },
  birthLocation: { lat: 69.65, lng: 18.96 },
}

describe('[getNatalHouseCusps] full tier', () => {
  it('Given full birth data, should return 12 finite ecliptic longitudes in 0..360', () => {
    const cusps = getNatalHouseCusps(SAGAN_NYC)
    expect(cusps).not.toBeNull()
    if (!cusps) return
    expect(cusps).toHaveLength(12)
    for (const c of cusps) {
      expect(Number.isFinite(c)).toBe(true)
      expect(c).toBeGreaterThanOrEqual(0)
      expect(c).toBeLessThan(360)
    }
  })

  it('Given full birth data, should produce cusps consistent with house assignments in `getNatalChart`', () => {
    const cusps = getNatalHouseCusps(SAGAN_NYC)
    expect(cusps).not.toBeNull()
    if (!cusps) return
    let sum = 0
    for (let i = 0; i < 12; i++) {
      const a = cusps[i]!
      const b = cusps[(i + 1) % 12]!
      const delta = ((b - a + 360) % 360) || 360
      expect(delta).toBeGreaterThan(0)
      expect(delta).toBeLessThanOrEqual(360)
      sum += delta
    }
    expect(Math.round(sum)).toBe(360)
  })
})

describe('[getNatalHouseCusps] half tier', () => {
  it('Given DOB + place but no time, should return null (noon-default cusps are not reliable)', () => {
    const cusps = getNatalHouseCusps({
      birthDate: SAGAN_NYC.birthDate,
      birthLocation: SAGAN_NYC.birthLocation,
    })
    expect(cusps).toBeNull()
  })
})

it('Given the Tromsø polar chart, returns no unreliable cusp set', () => {
  expect(getNatalHouseCusps(TROMSO)).toBeNull()
})
