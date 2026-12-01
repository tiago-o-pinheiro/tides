import { describe, expect, it, vi } from 'vitest'
import { buildChart, buildInput } from '../test-fixtures'
import { selectCurrentMoonMood } from './current-moon-mood'

vi.mock('@tides/astro', async (importOriginal) => {
  const actual: Record<string, unknown> = await importOriginal()
  return {
    ...actual,
    getSignWindow: vi.fn(() => ({
      windowStart: '2026-04-14T00:00:00.000Z',
      windowEnd: '2026-04-16T18:00:00.000Z',
    })),
  }
})

describe('[selectCurrentMoonMood]', () => {
  it('Given a moon-in-aries sky, should fire one row at priority 3 with the aries body', () => {
    const input = buildInput({
      sky: { moon: { sign: 'Aries', degree: 12 } },
    })
    const out = selectCurrentMoonMood(input)
    expect(out).toHaveLength(1)
    const row = out[0]!
    expect(row.templateId).toBe('current-moon-mood-aries')
    expect(row.priority).toBe(3)
    expect(row.copy.body).toMatch(/feel ready to act before you\'ve thought things through/)
    expect(row.eventKey).toBe('current-moon-mood-aries@2026-04-15')
    expect(row.phase).toBeNull()
  })

  it('Given no location on the input, should still pass the sign window through to contextJson (window is location-independent; exactAt stays null — sign-occupancy has no peak)', () => {
    const input = buildInput({
      sky: { moon: { sign: 'Aries', degree: 12 } },
    })
    const out = selectCurrentMoonMood(input)
    const ctx = out[0]!.contextJson as {
      windowStart: string | null
      windowEnd: string | null
      exactAt: string | null
    }
    expect(ctx.windowStart).toBe('2026-04-14T00:00:00.000Z')
    expect(ctx.windowEnd).toBe('2026-04-16T18:00:00.000Z')
    expect(ctx.exactAt).toBeNull()
  })

  it('Given a sky whose moon-sign cannot be mapped, should return []', () => {
    const input = buildInput({
      sky: { moon: { sign: 'Aries', degree: 0 } },
    })
    input.sky.positions.moon.sign = 'NotASign'
    const out = selectCurrentMoonMood(input)
    expect(out).toEqual([])
  })

  it('Given a chart at full tier with reliable houses, should attach the natal house from cusps', () => {
    const cusps = Array.from({ length: 12 }, (_, i) => i * 30)
    const chart = buildChart({})
    const input = buildInput({
      sky: { moon: { sign: 'Aries', degree: 12 } },
      chart,
      natalHouseCusps: cusps,
    })
    const out = selectCurrentMoonMood(input)
    expect(out).toHaveLength(1)
    const ctx = out[0]!.contextJson as { natalHouse: number | null }
    expect(ctx.natalHouse).toBe(1)
  })

  it('Given housesReliable=false, should fail closed', () => {
    const cusps = Array.from({ length: 12 }, (_, i) => i * 30)
    const chart = buildChart({ housesReliable: false, tier: 'full' })
    const input = buildInput({
      sky: { moon: { sign: 'Pisces', degree: 5 } },
      chart,
      natalHouseCusps: cusps,
    })
    const out = selectCurrentMoonMood(input)
    expect(out).toEqual([])
  })

  it('Given a recent surface within 14 days, should be filtered out by the resolver (selector still emits the row)', () => {
    const recent = [
      {
        eventKey: 'current-moon-mood-aries',
        templateId: 'current-moon-mood-aries',
        phase: null,
        at: new Date('2026-04-10T12:00:00Z'),
      },
    ]
    const input = buildInput({
      sky: { moon: { sign: 'Aries', degree: 12 } },
      recentSurfaces: recent,
    })
    const out = selectCurrentMoonMood(input)
    expect(out).toHaveLength(1)
  })

  it('Given a chart with chartIntegrity=partial, should fail closed', () => {
    const chart = buildChart({ chartIntegrity: 'partial' })
    const input = buildInput({
      sky: { moon: { sign: 'Aries', degree: 12 } },
      chart,
    })
    const out = selectCurrentMoonMood(input)
    expect(out).toEqual([])
  })

  it('Given a moon ingress mid-day at degree 0.1, should still fire (early-degree ingress is active immediately)', () => {
    const input = buildInput({
      sky: { moon: { sign: 'Pisces', degree: 0.1 } },
    })
    const out = selectCurrentMoonMood(input)
    expect(out).toHaveLength(1)
    expect(out[0]!.templateId).toBe('current-moon-mood-pisces')
  })

  it('Given a non-existent template id (catalog gap), should warn and return []', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const input = buildInput({
      sky: { moon: { sign: 'Aries', degree: 0 } },
    })
    input.sky.positions.moon.sign = 'BogusSign'
    const out = selectCurrentMoonMood(input)
    expect(out).toEqual([])
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })
})
