import { describe, expect, it } from 'vitest'
import {
  effectiveAstrologyEnabled,
  hasCompleteBirthData,
  normalizeBirthTime,
  parseBirthTime,
} from './birth-data'

const NOW = new Date('2026-09-10T12:00:00.000Z')
const COMPLETE = {
  birthDate: '1990-06-15',
  birthTime: '08:05',
  birthPlace: 'Barcelona, Spain',
  birthPlaceLat: 41.3851,
  birthPlaceLng: 2.1734,
}

describe('[hasCompleteBirthData]', () => {
  it('Given the complete package, should accept astrology', () => {
    expect(hasCompleteBirthData(COMPLETE, NOW)).toBe(true)
  })

  it('Given midnight and zero coordinates, should keep valid values', () => {
    expect(
      hasCompleteBirthData(
        { ...COMPLETE, birthTime: '00:00', birthPlaceLat: 0, birthPlaceLng: 0 },
        NOW,
      ),
    ).toBe(true)
  })

  it('Given a valid leap day, should accept the civil date', () => {
    expect(hasCompleteBirthData({ ...COMPLETE, birthDate: '2024-02-29' }, NOW)).toBe(true)
  })

  it.each([
    ['future date', { birthDate: '2026-09-11' }],
    ['invalid leap day', { birthDate: '2025-02-29' }],
    ['malformed date', { birthDate: '1990-6-15' }],
    ['missing time', { birthTime: null }],
    ['malformed time', { birthTime: '8:5' }],
    ['late time', { birthTime: '24:00' }],
    ['blank place', { birthPlace: '   ' }],
    ['latitude below range', { birthPlaceLat: -91 }],
    ['latitude above range', { birthPlaceLat: 91 }],
    ['longitude below range', { birthPlaceLng: -181 }],
    ['longitude above range', { birthPlaceLng: 181 }],
    ['non-finite latitude', { birthPlaceLat: Number.NaN }],
  ])('Given %s, should reject the package', (_label, override) => {
    expect(hasCompleteBirthData({ ...COMPLETE, ...override }, NOW)).toBe(false)
  })
})

describe('[birth time parsing]', () => {
  it('Given a legacy one-digit hour, should read and normalize it', () => {
    expect(parseBirthTime('8:05')).toEqual({ hour: 8, minute: 5 })
    expect(normalizeBirthTime('8:05')).toBe('08:05')
  })
})

describe('[effectiveAstrologyEnabled]', () => {
  it('Given complete data and explicit opt-in, should be on', () => {
    expect(effectiveAstrologyEnabled({ ...COMPLETE, astrologyEnabled: true }, NOW)).toBe(true)
  })

  it('Given incomplete data or no explicit opt-in, should be off', () => {
    expect(effectiveAstrologyEnabled({ ...COMPLETE, astrologyEnabled: false }, NOW)).toBe(false)
    expect(
      effectiveAstrologyEnabled({ ...COMPLETE, birthTime: null, astrologyEnabled: true }, NOW),
    ).toBe(false)
  })
})
