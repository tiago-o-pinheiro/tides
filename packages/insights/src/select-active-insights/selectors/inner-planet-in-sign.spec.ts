import { describe, expect, it, vi } from 'vitest'
import { buildChart, buildInput } from '../test-fixtures'
import { selectInnerPlanetInSign } from './inner-planet-in-sign'

vi.mock('@tides/astro', async (importOriginal) => {
  const actual: Record<string, unknown> = await importOriginal()
  return {
    ...actual,
    getSignWindow: vi.fn((planet: string) => ({
      windowStart: `2026-04-15T00:00:00.000Z`,
      windowEnd: `2026-05-${planet === 'mercury' ? '02' : planet === 'venus' ? '09' : '24'}T00:00:00.000Z`,
    })),
  }
})

describe('[selectInnerPlanetInSign]', () => {
  it('Given Mercury, Venus, and Mars all in their own signs, should fire three rows', () => {
    const input = buildInput({
      sky: {
        mercury: { sign: 'Gemini', degree: 5 },
        venus: { sign: 'Taurus', degree: 5 },
        mars: { sign: 'Aries', degree: 5 },
      },
    })
    const out = selectInnerPlanetInSign(input)
    expect(out).toHaveLength(3)
    const ids = out.map((r) => r.templateId).sort()
    expect(ids).toEqual([
      'inner-planet-mars-in-aries',
      'inner-planet-mercury-in-gemini',
      'inner-planet-venus-in-taurus',
    ])
  })

  it('Given Mercury at early-phase degree (5°), should lift priority to 5', () => {
    const input = buildInput({
      sky: {
        mercury: { sign: 'Gemini', degree: 5 },
      },
    })
    const out = selectInnerPlanetInSign(input)
    const merc = out.find((r) => r.templateId === 'inner-planet-mercury-in-gemini')!
    expect(merc.priority).toBe(5)
    expect(merc.phase).toBe('early')
  })

  it('Given Mercury at mid-phase degree (15°), should keep priority at 4', () => {
    const input = buildInput({
      sky: {
        mercury: { sign: 'Gemini', degree: 15 },
      },
    })
    const out = selectInnerPlanetInSign(input)
    const merc = out.find((r) => r.templateId === 'inner-planet-mercury-in-gemini')!
    expect(merc.priority).toBe(4)
    expect(merc.phase).toBe('mid')
  })

  it('Given Mercury and Venus in the same sign (Libra), should emit two distinct rows', () => {
    const input = buildInput({
      sky: {
        mercury: { sign: 'Libra', degree: 5 },
        venus: { sign: 'Libra', degree: 5 },
      },
    })
    const out = selectInnerPlanetInSign(input)
    const ids = out
      .map((r) => r.templateId)
      .filter((id) => id.includes('libra'))
      .sort()
    expect(ids).toEqual([
      'inner-planet-mercury-in-libra',
      'inner-planet-venus-in-libra',
    ])
  })

  it('Given a historical uncertain chart, should fail closed', () => {
    const chart = buildChart({
      tier: 'half',
      housesReliable: false,
      angles: null,
      cuspUncertainBodies: ['mercury'],
    })
    const input = buildInput({
      sky: {
        mercury: { sign: 'Gemini', degree: 5 },
      },
      chart,
    })
    const out = selectInnerPlanetInSign(input)
    expect(out).toEqual([])
  })

  it('Given a Full-tier chart with reliable houses and cusps, should attach the inner-planet natal house', () => {
    const cusps = Array.from({ length: 12 }, (_, i) => i * 30)
    const chart = buildChart({})
    const input = buildInput({
      sky: {
        mercury: { sign: 'Gemini', degree: 5 },
      },
      chart,
      natalHouseCusps: cusps,
    })
    const out = selectInnerPlanetInSign(input)
    const merc = out.find((r) => r.templateId === 'inner-planet-mercury-in-gemini')!
    const ctx = merc.contextJson as { natalHouse: number | null }
    expect(ctx.natalHouse).toBe(3)
  })

  it('Given a sky with bogus inner-planet sign, should skip that planet but keep the others', () => {
    const input = buildInput({
      sky: {
        mercury: { sign: 'Gemini', degree: 5 },
        venus: { sign: 'Taurus', degree: 5 },
      },
    })
    input.sky.positions.venus.sign = 'NotASign'
    const out = selectInnerPlanetInSign(input)
    const ids = out.map((r) => r.templateId)
    expect(ids).toContain('inner-planet-mercury-in-gemini')
    expect(ids).not.toContain('inner-planet-venus-in-taurus')
  })

  it('Given a Mercury retrograde back into the prior sign, should flip the active template (selector treats it as a sign change)', () => {
    // Mercury at 25° Taurus today (post-retrograde re-entry, late phase).
    const input = buildInput({
      sky: {
        mercury: { sign: 'Taurus', degree: 25 },
      },
    })
    const out = selectInnerPlanetInSign(input)
    const merc = out.find((r) => r.templateId === 'inner-planet-mercury-in-taurus')!
    expect(merc).toBeDefined()
    expect(merc.phase).toBe('late')
  })

  it('Given no location on the input, should call getSignWindow per planet and pass each result through to contextJson (window is location-independent)', () => {
    const input = buildInput({
      sky: {
        mercury: { sign: 'Gemini', degree: 5 },
        venus: { sign: 'Taurus', degree: 5 },
        mars: { sign: 'Aries', degree: 5 },
      },
    })
    const out = selectInnerPlanetInSign(input)
    const merc = out.find((r) => r.templateId === 'inner-planet-mercury-in-gemini')!
    const venus = out.find((r) => r.templateId === 'inner-planet-venus-in-taurus')!
    const mars = out.find((r) => r.templateId === 'inner-planet-mars-in-aries')!
    const mercCtx = merc.contextJson as { windowEnd: string; exactAt: string | null }
    const venusCtx = venus.contextJson as { windowEnd: string; exactAt: string | null }
    const marsCtx = mars.contextJson as { windowEnd: string; exactAt: string | null }
    expect(mercCtx.windowEnd).toBe('2026-05-02T00:00:00.000Z')
    expect(venusCtx.windowEnd).toBe('2026-05-09T00:00:00.000Z')
    expect(marsCtx.windowEnd).toBe('2026-05-24T00:00:00.000Z')
    expect(mercCtx.exactAt).toBeNull()
    expect(venusCtx.exactAt).toBeNull()
    expect(marsCtx.exactAt).toBeNull()
  })
})
