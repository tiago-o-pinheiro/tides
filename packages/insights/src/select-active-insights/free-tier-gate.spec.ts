import { describe, expect, it } from 'vitest'
import type { TransitAbsLongitudes } from '@tides/astro'
import { selectActiveInsights } from './select-active-insights'
import { buildChart, buildInput, lonFor, positionAt } from './test-fixtures'

const FULL_CUSPS = Array.from({ length: 12 }, (_, index) => index * 30)

const buildFullDataInput = (entitlement: 'free' | 'full') => {
  const chart = buildChart({
    positions: {
      sun: positionAt('Taurus', 5, 2),
      moon: positionAt('Gemini', 6, 3),
      mercury: positionAt('Gemini', 5, 3),
      venus: positionAt('Aries', 20, 1),
      mars: positionAt('Leo', 15, 5),
    },
  })
  const transitAbsLongitudes: TransitAbsLongitudes = {
    sun: lonFor('Gemini', 6),
    moon: lonFor('Aries', 12),
    mercury: lonFor('Gemini', 5),
    venus: lonFor('Taurus', 5),
    mars: lonFor('Cancer', 5),
  }
  const nextDayTransits: TransitAbsLongitudes = {
    sun: lonFor('Gemini', 6.5),
    moon: lonFor('Aries', 24),
    mercury: lonFor('Gemini', 5.5),
    venus: lonFor('Taurus', 5.5),
    mars: lonFor('Cancer', 5.5),
  }
  return {
    ...buildInput({
      sky: {
        sun: { sign: 'Gemini', degree: 6 },
        moon: { sign: 'Aries', degree: 12 },
        mercury: { sign: 'Gemini', degree: 5 },
        venus: { sign: 'Taurus', degree: 5 },
        mars: { sign: 'Cancer', degree: 5 },
      },
      chart,
      tier: entitlement,
      natalHouseCusps: FULL_CUSPS,
      lunation: {
        event: 'new-moon',
        dateUTC: '2026-04-15T08:00:00Z',
        absLongitude: lonFor('Gemini', 6),
        isEclipse: false,
      },
    }),
    transitAbsLongitudes,
    nextDayTransits,
  }
}

describe('ResolverTier entitlement remains independent from natal completeness', () => {
  it('free entitlement keeps collective families on full copy and withholds transit-to-natal', () => {
    const rows = selectActiveInsights(buildFullDataInput('free'))
    expect(rows.some((row) => row.templateId.startsWith('seasonal-sun-'))).toBe(true)
    expect(rows.some((row) => row.templateId.startsWith('current-moon-mood-'))).toBe(true)
    expect(rows.some((row) => row.templateId.startsWith('inner-planet-'))).toBe(true)
    expect(rows.some((row) => row.templateId.startsWith('transit-aspect-'))).toBe(false)
    expect(
      rows.every((row) => (row.contextJson as { tier?: string }).tier === 'full'),
    ).toBe(true)
  })

  it('full entitlement can surface natal transit families from the same full chart', () => {
    const rows = selectActiveInsights(buildFullDataInput('full'))
    expect(rows.some((row) => row.templateId.startsWith('transit-aspect-'))).toBe(true)
    expect(
      rows.every((row) => (row.contextJson as { tier?: string }).tier === 'full'),
    ).toBe(true)
  })

  it('neither entitlement surfaces astrology from a historical incomplete chart', () => {
    const chart = buildChart({ tier: 'half', housesReliable: false })
    for (const tier of ['free', 'full'] as const) {
      const rows = selectActiveInsights(
        buildInput({ sky: { moon: { sign: 'Aries', degree: 5 } }, chart, tier }),
      )
      expect(rows).toEqual([])
    }
  })
})
