import { describe, expect, it } from 'vitest'
import type { NatalChart, PlanetKey } from '@tides/astro'
import { buildWeeklyDigest, type Tier } from './build-weekly-digest'

const WEEK_START = new Date('2026-07-05T00:00:00Z')
const WEEK_END = new Date('2026-07-12T00:00:00Z')

const ZODIAC = [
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

const chartFixture = (overrides: {
  tier?: Tier
  housesReliable?: boolean
  chartIntegrity?: 'ok' | 'partial'
  cuspUncertainBodies?: PlanetKey[]
  withAngles?: boolean
} = {}): NatalChart => ({
  positions: {
    sun: { sign: 'Cancer', degreeInSign: 14, house: 10, uncertain: false },
    moon: { sign: 'Pisces', degreeInSign: 3, house: 6, uncertain: false },
    mercury: { sign: 'Cancer', degreeInSign: 2, house: 9, uncertain: false },
    venus: { sign: 'Gemini', degreeInSign: 20, house: 8, uncertain: false },
    mars: { sign: 'Leo', degreeInSign: 8, house: 11, uncertain: false },
    jupiter: { sign: 'Cancer', degreeInSign: 25, house: 10, uncertain: false },
    saturn: { sign: 'Aries', degreeInSign: 1, house: 7, uncertain: false },
    uranus: { sign: 'Taurus', degreeInSign: 27, house: 8, uncertain: false },
    neptune: { sign: 'Aries', degreeInSign: 2, house: 7, uncertain: false },
    pluto: { sign: 'Aquarius', degreeInSign: 3, house: 5, uncertain: false },
  },
  angles:
    (overrides.withAngles ?? true)
      ? {
          asc: { sign: 'Libra', degreeInSign: 5 },
          mc: { sign: 'Cancer', degreeInSign: 10 },
          dsc: { sign: 'Aries', degreeInSign: 5 },
          ic: { sign: 'Capricorn', degreeInSign: 10 },
        }
      : null,
  moonPhase: { phase: 'full', illumination: 1, age: 14.7, waxing: false },
  housesReliable: overrides.housesReliable ?? true,
  tier: overrides.tier ?? 'full',
  cuspUncertainBodies: overrides.cuspUncertainBodies ?? [],
  chartIntegrity: overrides.chartIntegrity ?? 'ok',
})

describe('[buildWeeklyDigest] complete-chart requirement', () => {
  it.each([
    ['missing', null],
    ['partial', chartFixture({ chartIntegrity: 'partial' })],
    ['historical half', chartFixture({ tier: 'half', housesReliable: false })],
    ['uncertain', chartFixture({ cuspUncertainBodies: ['moon'] })],
  ] as const)('rejects a %s natal chart', (_label, natalChart) => {
    expect(() =>
      buildWeeklyDigest({
        natalChart,
        weekStart: WEEK_START,
        weekEnd: WEEK_END,
      }),
    ).toThrow('complete full natal chart')
  })
})

describe('[buildWeeklyDigest] full tier', () => {
  it('Given a time-precise chart, should allow houses and angle targets, capped at 5', () => {
    const digest = buildWeeklyDigest({
      natalChart: chartFixture({ tier: 'full', housesReliable: true }),
      weekStart: WEEK_START,
      weekEnd: WEEK_END,
    })
    expect(digest.tier).toBe('full')
    expect(digest.cuspUncertainBodies).toEqual([])
    expect(digest.transits.length).toBeLessThanOrEqual(5)
    for (const transit of digest.transits) {
      expect(transit.transitPlanet).not.toBe('moon')
      if (transit.house !== undefined) {
        expect(transit.house).toBeGreaterThanOrEqual(1)
        expect(transit.house).toBeLessThanOrEqual(12)
      }
      expect(typeof transit.themeToken).toBe('string')
      expect(transit.themeToken).toMatch(/^[a-z]+-[a-z]+$/)
    }
  })

  it('Given identical inputs, should produce a byte-identical digest (determinism)', () => {
    const input = {
      natalChart: chartFixture({ tier: 'full', housesReliable: true }),
      weekStart: WEEK_START,
      weekEnd: WEEK_END,
    }
    const a = buildWeeklyDigest(input)
    const b = buildWeeklyDigest(input)
    expect(JSON.stringify(a)).toBe(JSON.stringify(b))
  })
})

describe('[buildWeeklyDigest] lunation shape', () => {
  it('Given any week, should emit a well-formed lunation or null', () => {
    const digest = buildWeeklyDigest({
      natalChart: chartFixture(),
      weekStart: WEEK_START,
      weekEnd: WEEK_END,
    })
    if (digest.lunation !== null) {
      expect(['new', 'full']).toContain(digest.lunation.kind)
      expect(typeof digest.lunation.isEclipse).toBe('boolean')
      expect(ZODIAC).toContain(digest.lunation.sign)
      expect(new Date(digest.lunation.exactDate).getTime()).toBeGreaterThanOrEqual(WEEK_START.getTime())
      expect(new Date(digest.lunation.exactDate).getTime()).toBeLessThanOrEqual(WEEK_END.getTime())
      expect(digest.lunation.isHeadline).toBe(digest.lunation.hitsNatal !== undefined)
      if (digest.lunation.hitsNatal) {
        expect(digest.lunation.hitsNatal.orb).toBeLessThanOrEqual(3)
      }
    }
  })
})
