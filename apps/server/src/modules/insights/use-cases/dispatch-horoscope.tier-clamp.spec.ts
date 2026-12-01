import { describe, it, expect } from 'vitest'
import type { NatalChart } from '@tides/astro'
import { buildWeeklyDigest } from '@tides/insights'

const WEEK_START = new Date('2026-08-10T00:00:00.000Z')
const WEEK_END = new Date('2026-08-17T00:00:00.000Z')

const partialChart = (): NatalChart => ({
  positions: {
    sun: { sign: 'Leo', degreeInSign: 18, house: 10, uncertain: false },
    moon: { sign: 'Pisces', degreeInSign: 3, house: 6, uncertain: false },
    mercury: { sign: 'Virgo', degreeInSign: 2, house: 11, uncertain: false },
    venus: { sign: 'Cancer', degreeInSign: 20, house: 9, uncertain: false },
    mars: { sign: 'Libra', degreeInSign: 8, house: 12, uncertain: false },
    jupiter: { sign: 'Cancer', degreeInSign: 25, house: 9, uncertain: false },
    saturn: { sign: 'Aries', degreeInSign: 1, house: 6, uncertain: false },
    uranus: { sign: 'Taurus', degreeInSign: 27, house: 7, uncertain: false },
    neptune: { sign: 'Aries', degreeInSign: 2, house: 6, uncertain: false },
    pluto: { sign: 'Aquarius', degreeInSign: 3, house: 4, uncertain: false },
  },
  angles: {
    asc: { sign: 'Scorpio', degreeInSign: 5 },
    mc: { sign: 'Leo', degreeInSign: 10 },
    dsc: { sign: 'Taurus', degreeInSign: 5 },
    ic: { sign: 'Aquarius', degreeInSign: 10 },
  },
  moonPhase: { phase: 'full', illumination: 1, age: 14.7, waxing: false },
  housesReliable: true,
  tier: 'full',
  cuspUncertainBodies: [],
  chartIntegrity: 'partial',
})

describe('[buildWeeklyDigest] full-chart boundary', () => {
  it('Given a partial-integrity historical chart, should fail closed without a lower-tier digest', () => {
    expect(() =>
      buildWeeklyDigest({
        natalChart: partialChart(),
        weekStart: WEEK_START,
        weekEnd: WEEK_END,
      }),
    ).toThrow('A complete full natal chart is required')
  })

  it('Given a complete chart, should emit only the full tier', () => {
    const digest = buildWeeklyDigest({
      natalChart: { ...partialChart(), chartIntegrity: 'ok' },
      weekStart: WEEK_START,
      weekEnd: WEEK_END,
    })

    expect(digest.tier).toBe('full')
    expect(digest.cuspUncertainBodies).toEqual([])
  })
})
