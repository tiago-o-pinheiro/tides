import type { Models } from '@tides/models'
import { describe, expect, it } from 'vitest'
import { lensRows, optInRows, termsVersionText } from './feature-rows'

const features = (overrides: Partial<Models.AdminFeatures> = {}): Models.AdminFeatures => ({
  asOf: '2026-10-19T12:00:00.000Z',
  accounts: 58,
  astrologyEffective: 10,
  astrologyIncomplete: 6,
  aiReflectionsEnabled: 45,
  resurfacingEnabled: 58,
  dreamJournalEnabled: 20,
  foundingMembers: 55,
  languages: [],
  reflectionLenses: [],
  awarenessConsent: {
    granted: { suppressed: false, count: 9 },
    withdrawn: { suppressed: true },
    never: { suppressed: false, count: 47 },
  },
  questionsConsent: [],
  terms: { currentVersion: 'privacy:1.12|terms:1.7', acceptedCurrent: 51, pending: 4, declined: 3 },
  ...overrides,
})

describe('[feature rows]', () => {
  it('Given the opt-ins, should say what on means for each, against every account', () => {
    const rows = optInRows(features())
    expect(rows.map((row) => row.name)).toEqual([
      'Astrology layer',
      'AI reflections',
      'Resurfacing',
      'Dream journal',
      'Awareness',
      'Founding member',
    ])
    expect(rows[0]?.note).toBe('Effective: opted in, with complete birth data. 6 more asked but have gaps.')
    expect(rows[1]?.note).toBe('13 people switched it off.')
    expect(rows[2]?.note).toBe('No one has switched it off.')
    expect(rows[4]?.on).toEqual({ suppressed: false, count: 9 })
    expect(rows.every((row) => row.outOf === 58)).toBe(true)
  })

  it('Given the stored version pair, should name each document', () => {
    expect(termsVersionText('privacy:1.12|terms:1.7')).toBe('Privacy 1.12, Terms 1.7')
  })

  it('Given lens keys, should use their reading names', () => {
    expect(lensRows([{ key: 'psychoanalysis', count: 12 }, { key: 'cbt', count: 3 }]).map((row) => row.label)).toEqual([
      'Psychoanalytic',
      'CBT',
    ])
  })
})
