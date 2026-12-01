import { describe, expect, it } from 'vitest'
import { SKY_MOTIF_TABLE } from './sky-motif-table'

const SIGNS = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
] as const
const LUNATIONS = ['new-moon', 'full-moon', 'eclipse'] as const
const ASPECTS = ['conjunction', 'sextile', 'square', 'trine', 'opposition'] as const
const STATIONS = ['retrograde', 'direct'] as const

const BANNED =
  /moon|luna|lua|crescent|disc|disk|glyph|letter|number|text|word|face|person|figure of a|animal|purple|magenta|fire|flame|sun/i
const MAX_LENGTH = 220

const phrases = (): string[] => [
  ...Object.values(SKY_MOTIF_TABLE.bySign).flatMap((row) => Object.values(row)),
  ...Object.values(SKY_MOTIF_TABLE.byLunation).map((row) => row.sky),
  ...Object.values(SKY_MOTIF_TABLE.byAspect).map((row) => row.lines),
  ...Object.values(SKY_MOTIF_TABLE.byStation).map((row) => row.lines),
]

describe('SKY_MOTIF_TABLE', () => {
  it('Given the table, should hold all twelve signs with light, landform and constellation', () => {
    expect(Object.keys(SKY_MOTIF_TABLE.bySign).sort()).toEqual([...SIGNS].sort())
    for (const sign of SIGNS) {
      const row = SKY_MOTIF_TABLE.bySign[sign]
      expect(row.light.length).toBeGreaterThan(0)
      expect(row.landform.length).toBeGreaterThan(0)
      expect(row.constellation.length).toBeGreaterThan(0)
    }
  })

  it('Given the table, should hold new-moon, full-moon and eclipse', () => {
    expect(Object.keys(SKY_MOTIF_TABLE.byLunation).sort()).toEqual([...LUNATIONS].sort())
  })

  it('Given the table, should hold every major aspect type', () => {
    expect(Object.keys(SKY_MOTIF_TABLE.byAspect).sort()).toEqual([...ASPECTS].sort())
  })

  it('Given the table, should hold retrograde and direct', () => {
    expect(Object.keys(SKY_MOTIF_TABLE.byStation).sort()).toEqual([...STATIONS].sort())
  })

  it('Given every phrase, should not contain a banned word', () => {
    for (const phrase of phrases()) {
      expect(phrase, phrase).not.toMatch(BANNED)
    }
  })

  it('Given every phrase, should stay within 220 characters', () => {
    for (const phrase of phrases()) {
      expect(phrase.length, phrase).toBeLessThanOrEqual(MAX_LENGTH)
      expect(phrase.length).toBeGreaterThan(0)
    }
  })

  it('Given every constellation, should describe fine brass star lines', () => {
    for (const sign of SIGNS) {
      expect(SKY_MOTIF_TABLE.bySign[sign].constellation).toMatch(/fine brass star lines/)
    }
  })
})
