import { describe, expect, it } from 'vitest'
import { isFullNatalChart, type NatalChart, type PlanetKey } from './types'

const chart = (): NatalChart => ({
  positions: Object.fromEntries(
    [
      'sun',
      'moon',
      'mercury',
      'venus',
      'mars',
      'jupiter',
      'saturn',
      'uranus',
      'neptune',
      'pluto',
    ].map((key) => [
      key,
      { sign: 'Aries', degreeInSign: 10, house: 1, uncertain: false },
    ]),
  ) as Record<PlanetKey, NatalChart['positions'][PlanetKey]>,
  angles: {
    asc: { sign: 'Aries', degreeInSign: 10 },
    mc: { sign: 'Cancer', degreeInSign: 10 },
    dsc: { sign: 'Libra', degreeInSign: 10 },
    ic: { sign: 'Capricorn', degreeInSign: 10 },
  },
  moonPhase: { phase: 'full', illumination: 1, age: 14.7, waxing: false },
  housesReliable: true,
  tier: 'full',
  cuspUncertainBodies: [],
  chartIntegrity: 'ok',
})

describe('[isFullNatalChart]', () => {
  it('accepts a complete reliable full chart', () => {
    expect(isFullNatalChart(chart())).toBe(true)
  })

  it('accepts old chart JSON without cusps and new chart JSON with validated cusps', () => {
    const legacy = JSON.parse(JSON.stringify(chart())) as unknown
    expect(isFullNatalChart(legacy)).toBe(true)
    expect(isFullNatalChart({ ...chart(), houseCusps: Array.from({ length: 12 }, (_, i) => i * 30) })).toBe(true)
  })

  it('rejects a stored chart that claims reliable houses with malformed cusps', () => {
    expect(isFullNatalChart({ ...chart(), houseCusps: [119.1, 288.7, 292.4, 121.1, 135.9, 196.2, 299.1, 108.7, 112.4, 301.1, 315.9, 16.2] })).toBe(false)
  })

  it.each([
    ['historical tier', { tier: 'half' }],
    ['unreliable houses', { housesReliable: false }],
    ['partial integrity', { chartIntegrity: 'partial' }],
    ['cusp uncertainty', { cuspUncertainBodies: ['moon'] }],
    ['missing moon phase', { moonPhase: null }],
    [
      'invalid moon phase',
      { moonPhase: { phase: 'not-a-phase', illumination: 1, age: 14.7, waxing: false } },
    ],
  ])('rejects %s', (_label, override) => {
    expect(isFullNatalChart({ ...chart(), ...override })).toBe(false)
  })

  it('rejects malformed stored placement and angle signs', () => {
    const malformed = chart()
    malformed.positions.sun.sign = 'NotASign'
    malformed.angles!.asc.sign = 'AlsoNotASign'
    expect(isFullNatalChart(malformed)).toBe(false)
  })

  it('accepts old positions without retrograde and rejects non-boolean stored flags', () => {
    expect(isFullNatalChart(chart())).toBe(true)
    const withRetrograde = chart()
    withRetrograde.positions.mercury.retrograde = true
    expect(isFullNatalChart(withRetrograde)).toBe(true)
    expect(isFullNatalChart({ ...withRetrograde, positions: {
      ...withRetrograde.positions,
      mercury: { ...withRetrograde.positions.mercury, retrograde: 'yes' },
    } })).toBe(false)
  })
})
