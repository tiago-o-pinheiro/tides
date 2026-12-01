import { describe, expect, it } from 'vitest'

import { weeklySkyArtKey } from './weekly-sky-art-key'

describe('[astro-art] weeklySkyArtKey', () => {
  it('Given four consecutive Mondays, should walk the four weekly keys in order', () => {
    const keys = ['2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23'].map(weeklySkyArtKey)
    expect(keys).toEqual(['cielo-semana-2', 'cielo-semana-3', 'cielo-semana-4', 'cielo-semana-1'])
  })

  it('Given ISO week 45 of 2026, should pick index 45 mod 4', () => {
    expect(weeklySkyArtKey('2026-11-02')).toBe('cielo-semana-2')
  })

  it('Given any day of the same ISO week, should return the same key', () => {
    const week = ['2026-11-02', '2026-11-04', '2026-11-08'].map(weeklySkyArtKey)
    expect(new Set(week).size).toBe(1)
  })

  it('Given a full ISO datetime, should read only its calendar date', () => {
    expect(weeklySkyArtKey('2026-11-02T00:00:00.000Z')).toBe(weeklySkyArtKey('2026-11-02'))
  })

  it('Given a year boundary inside ISO week 53, should keep week 53 until Monday', () => {
    expect(weeklySkyArtKey('2026-12-28')).toBe(weeklySkyArtKey('2027-01-01'))
    expect(weeklySkyArtKey('2027-01-11')).toBe('cielo-semana-3')
  })

  it('Given an unparsable value, should fall back to the first key', () => {
    expect(weeklySkyArtKey('soon')).toBe('cielo-semana-1')
  })
})
