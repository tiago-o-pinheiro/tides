import { describe, expect, it, vi } from 'vitest'
import { buildChart, buildInput, positionAt } from '../test-fixtures'
import { selectSeasonalSunSign } from './seasonal-sun-sign'

vi.mock('@tides/astro', async (importOriginal) => {
  const actual: Record<string, unknown> = await importOriginal()
  return {
    ...actual,
    getSignWindow: vi.fn(() => ({
      windowStart: '2026-04-20T06:00:00.000Z',
      windowEnd: '2026-05-21T08:00:00.000Z',
    })),
  }
})

describe('[selectSeasonalSunSign]', () => {
  it('Given Sun in Gemini at 5° (early), should fire one row at priority 3 with windowPhase=early', () => {
    const input = buildInput({
      sky: { sun: { sign: 'Gemini', degree: 5 } },
    })
    const out = selectSeasonalSunSign(input)
    expect(out).toHaveLength(1)
    const row = out[0]!
    expect(row.templateId).toBe('seasonal-sun-gemini')
    expect(row.priority).toBe(3)
    expect(row.phase).toBe('early')
    expect(row.copy.body.length).toBeGreaterThan(0)
  })

  it('Given Sun mid-window (15°), should pick windowPhase=mid', () => {
    const input = buildInput({
      sky: { sun: { sign: 'Gemini', degree: 15 } },
    })
    const out = selectSeasonalSunSign(input)
    expect(out[0]!.phase).toBe('mid')
  })

  it('Given Sun late-window (25°), should pick windowPhase=late', () => {
    const input = buildInput({
      sky: { sun: { sign: 'Gemini', degree: 25 } },
    })
    const out = selectSeasonalSunSign(input)
    expect(out[0]!.phase).toBe('late')
  })

  it('Given a full chart with transit Sun within 1° of natal Moon, should lift priority to 5 and key luminaryContact=moon', () => {
    const chart = buildChart({
      tier: 'full',
      housesReliable: true,
      positions: {
        moon: positionAt('Gemini', 5, 7, false),
      },
    })
    const input = buildInput({
      sky: { sun: { sign: 'Gemini', degree: 5 } },
      chart,
    })
    const out = selectSeasonalSunSign(input)
    expect(out).toHaveLength(1)
    expect(out[0]!.priority).toBe(5)
    const ctx = out[0]!.contextJson as { luminaryContact: string | null }
    expect(ctx.luminaryContact).toBe('moon')
  })

  it('Given a full chart with transit Sun within 3° of natal Sun, should lift priority and key luminaryContact=sun', () => {
    const chart = buildChart({
      tier: 'full',
      housesReliable: true,
      positions: {
        sun: positionAt('Gemini', 7, 5, false),
      },
    })
    const input = buildInput({
      sky: { sun: { sign: 'Gemini', degree: 5 } },
      chart,
    })
    const out = selectSeasonalSunSign(input)
    expect(out).toHaveLength(1)
    expect(out[0]!.priority).toBe(5)
    const ctx = out[0]!.contextJson as { luminaryContact: string | null }
    expect(ctx.luminaryContact).toBe('sun')
  })

  it('Given a historical cusp-uncertain chart, should fail closed', () => {
    const chart = buildChart({
      tier: 'full',
      housesReliable: true,
      cuspUncertainBodies: ['sun'],
      positions: {
        sun: positionAt('Gemini', 7, null, true),
      },
    })
    const input = buildInput({
      sky: { sun: { sign: 'Gemini', degree: 5 } },
      chart,
    })
    const out = selectSeasonalSunSign(input)
    expect(out).toEqual([])
  })

  it('Given a Full-tier chart with reliable houses and cusps, should attach the transit Sun natal house', () => {
    const cusps = Array.from({ length: 12 }, (_, i) => i * 30)
    const chart = buildChart({})
    const input = buildInput({
      sky: { sun: { sign: 'Gemini', degree: 5 } },
      chart,
      natalHouseCusps: cusps,
    })
    const out = selectSeasonalSunSign(input)
    expect(out).toHaveLength(1)
    const ctx = out[0]!.contextJson as { natalHouse: number | null }
    expect(ctx.natalHouse).toBe(3)
  })

  it('Given a chartIntegrity=partial chart, should fail closed', () => {
    const chart = buildChart({ chartIntegrity: 'partial' })
    const input = buildInput({
      sky: { sun: { sign: 'Aries', degree: 5 } },
      chart,
    })
    const out = selectSeasonalSunSign(input)
    expect(out).toEqual([])
  })

  it('Given a sky whose sun-sign cannot be mapped, should return []', () => {
    const input = buildInput({
      sky: { sun: { sign: 'Aries', degree: 0 } },
    })
    input.sky.positions.sun.sign = 'NotASign'
    const out = selectSeasonalSunSign(input)
    expect(out).toEqual([])
  })

  it('Given no location on the input, should still pass the sign window through to contextJson (window is location-independent)', () => {
    const input = buildInput({
      sky: { sun: { sign: 'Gemini', degree: 5 } },
    })
    const out = selectSeasonalSunSign(input)
    const ctx = out[0]!.contextJson as {
      windowStart: string | null
      windowEnd: string | null
      exactAt: string | null
    }
    expect(ctx.windowStart).toBe('2026-04-20T06:00:00.000Z')
    expect(ctx.windowEnd).toBe('2026-05-21T08:00:00.000Z')
    expect(ctx.exactAt).toBeNull()
  })

  it('Given an older 7-body natal chart missing outer planets, should not throw', () => {
    const chart = buildChart({
      tier: 'full',
      housesReliable: true,
      positions: {
        moon: positionAt('Gemini', 5, null, false),
      },
    })
    const positions = { ...chart.positions } as Record<string, unknown>
    delete positions.uranus
    delete positions.neptune
    delete positions.pluto
    chart.positions = positions as typeof chart.positions

    const input = buildInput({
      sky: { sun: { sign: 'Gemini', degree: 5 } },
      chart,
    })

    expect(() => selectSeasonalSunSign(input)).not.toThrow()
    const out = selectSeasonalSunSign(input)
    expect(out).toEqual([])
  })
})
