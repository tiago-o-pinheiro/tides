import { describe, expect, it } from 'vitest'
import { buildChart, buildInput, lonFor, positionAt } from '../test-fixtures'
import type { TransitAbsLongitudes } from '@tides/astro'
import { selectTransitAspectToNatal } from './transit-aspect-to-natal'

describe('[selectTransitAspectToNatal]', () => {
  it('Given transit Sun applying conjunction to natal Mercury, should fire one row at base priority 6 + Sun-involved (=7)', () => {
    const chart = buildChart({
      housesReliable: true,
      positions: {
        mercury: positionAt('Gemini', 5, 6, false),
      },
    })
    const transit: TransitAbsLongitudes = { sun: lonFor('Gemini', 4) }
    const tomorrow: TransitAbsLongitudes = { sun: lonFor('Gemini', 4.9) }
    const input = {
      ...buildInput({ sky: {}, chart, nextDayShift: 0 }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectTransitAspectToNatal(input)
    const row = out.find(
      (r) => r.templateId === 'transit-aspect-sun-mercury-conjunction',
    )
    expect(row).toBeDefined()
    expect(row!.phase).toBe('applying')
    expect(row!.priority).toBe(9)
  })

  it('Given transit Sun exactly conjunct natal Moon while transit Moon is genuinely out of orb of natal Sun, should fire transit-aspect-sun-moon-conjunction (previously dead: the faster body being present in the transit snapshot used to suppress this row unconditionally, regardless of orb)', () => {
    const chart = buildChart({
      housesReliable: true,
      positions: {
        moon: positionAt('Cancer', 12, 7, false),
        sun: positionAt('Leo', 20, 5, false),
      },
    })
    const natalMoonLon = lonFor('Cancer', 12)
    const transit: TransitAbsLongitudes = {
      sun: natalMoonLon,
      moon: lonFor('Scorpio', 25),
    }
    const tomorrow: TransitAbsLongitudes = {
      sun: natalMoonLon + 0.9,
      moon: lonFor('Scorpio', 25) + 13,
    }
    const input = {
      ...buildInput({ sky: {}, chart, nextDayShift: 0 }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectTransitAspectToNatal(input)
    const sunMoon = out.find(
      (r) => r.templateId === 'transit-aspect-sun-moon-conjunction',
    )
    expect(sunMoon).toBeDefined()
  })

  it('Given transit Sun and transit Moon each contact the other natal luminary, should preserve both personalized directions', () => {
    const chart = buildChart({
      housesReliable: true,
      positions: {
        moon: positionAt('Cancer', 10, 7, false),
        sun: positionAt('Cancer', 10, 7, false),
      },
    })
    const contactLongitude = lonFor('Cancer', 10)
    const input = {
      ...buildInput({ sky: {}, chart, nextDayShift: 0 }),
      transitAbsLongitudes: {
        sun: contactLongitude,
        moon: contactLongitude + 0.5,
      },
      nextDayTransits: {
        sun: contactLongitude + 1,
        moon: contactLongitude + 13,
      },
    }

    const out = selectTransitAspectToNatal(input)

    expect(out.map((row) => row.templateId)).toEqual(
      expect.arrayContaining([
        'transit-aspect-sun-moon-conjunction',
        'transit-aspect-moon-sun-conjunction',
      ]),
    )
  })

  it('Given transit Sun exactly conjunct natal Sun (a solar return), should drop silently — no catalog template exists for a same-planet row', () => {
    const chart = buildChart({
      angles: null,
      housesReliable: true,
      positions: {
        sun: positionAt('Gemini', 5, null, false),
      },
    })
    const transit: TransitAbsLongitudes = { sun: lonFor('Gemini', 5) }
    const tomorrow: TransitAbsLongitudes = { sun: lonFor('Gemini', 6) }
    const input = {
      ...buildInput({ sky: {}, chart, nextDayShift: 0 }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectTransitAspectToNatal(input)
    const sunSun = out.find((r) => {
      const ctx = r.contextJson as { transitPlanet?: string; natalTarget?: { key?: string } }
      return ctx.transitPlanet === 'sun' && ctx.natalTarget?.key === 'sun'
    })
    expect(sunSun).toBeUndefined()
  })

  it('Given transit Moon exactly conjunct natal Moon (a lunar return), should drop silently', () => {
    const chart = buildChart({
      angles: null,
      housesReliable: true,
      positions: {
        moon: positionAt('Cancer', 12, null, false),
      },
    })
    const moonLon = lonFor('Cancer', 12)
    const transit: TransitAbsLongitudes = { moon: moonLon }
    const tomorrow: TransitAbsLongitudes = { moon: moonLon + 13 }
    const input = {
      ...buildInput({ sky: {}, chart, nextDayShift: 0 }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectTransitAspectToNatal(input)
    const moonMoon = out.find(
      (r) => r.templateId === 'transit-aspect-moon-moon-conjunction',
    )
    expect(moonMoon).toBeUndefined()
  })

  it('Given a Jupiter aspect (gated body), should drop on the free-tier filter', () => {
    const chart = buildChart({
      angles: null,
      housesReliable: true,
      positions: {
        sun: positionAt('Gemini', 5, null, false),
      },
    })
    const transit: TransitAbsLongitudes = { jupiter: lonFor('Gemini', 4.5) }
    const tomorrow: TransitAbsLongitudes = { jupiter: lonFor('Gemini', 5.5) }
    const input = {
      ...buildInput({ sky: {}, chart, nextDayShift: 0 }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectTransitAspectToNatal(input)
    expect(out).toEqual([])
  })

  it('Given chart=null, should return []', () => {
    const input = buildInput({ sky: {}, chart: null })
    const out = selectTransitAspectToNatal(input)
    expect(out).toEqual([])
  })

  it('Given chartIntegrity=partial, should return []', () => {
    const chart = buildChart({ chartIntegrity: 'partial' })
    const input = buildInput({ sky: {}, chart })
    const out = selectTransitAspectToNatal(input)
    expect(out).toEqual([])
  })

  it('Given nextDayTransits missing, should return []', () => {
    const chart = buildChart({})
    const input = buildInput({ sky: {}, chart })
    delete (input as { nextDayTransits?: unknown }).nextDayTransits
    const out = selectTransitAspectToNatal(input)
    expect(out).toEqual([])
  })

  it('Given the natal Moon target with Moon in cuspUncertainBodies, should drop the moon-target aspect', () => {
    const chart = buildChart({
      angles: null,
      housesReliable: true,
      cuspUncertainBodies: ['moon'],
      positions: {
        moon: positionAt('Cancer', 12, null, true),
      },
    })
    const transit: TransitAbsLongitudes = { sun: lonFor('Cancer', 11) }
    const tomorrow: TransitAbsLongitudes = { sun: lonFor('Cancer', 12) }
    const input = {
      ...buildInput({ sky: {}, chart, nextDayShift: 0 }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectTransitAspectToNatal(input)
    const moonRow = out.find((r) => r.templateId.includes('moon'))
    expect(moonRow).toBeUndefined()
  })

  it('Given a transit Mars to natal Asc (Full-tier with angles), should surface the bespoke mars-asc template (Phase 4b.5 gap closure)', () => {
    const chart = buildChart({
      angles: {
        asc: { sign: 'Aries', degreeInSign: 0 },
        mc: { sign: 'Capricorn', degreeInSign: 0 },
        dsc: { sign: 'Libra', degreeInSign: 0 },
        ic: { sign: 'Cancer', degreeInSign: 0 },
      },
    })
    const transit: TransitAbsLongitudes = { mars: lonFor('Aries', 0.5) }
    const tomorrow: TransitAbsLongitudes = { mars: lonFor('Aries', 1.5) }
    const input = {
      ...buildInput({ sky: {}, chart, nextDayShift: 0 }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectTransitAspectToNatal(input)
    const marsAsc = out.find((r) => r.templateId === 'transit-aspect-mars-asc-conjunction')
    expect(marsAsc).toBeDefined()
    expect(marsAsc!.phase).toBe('separating')
  })

  it('Given a transit Sun to natal MC (sun-mc bespoke template), should fire and lift priority by +1 for angle target', () => {
    const chart = buildChart({
      angles: {
        asc: { sign: 'Aries', degreeInSign: 0 },
        mc: { sign: 'Capricorn', degreeInSign: 5 },
        dsc: { sign: 'Libra', degreeInSign: 0 },
        ic: { sign: 'Cancer', degreeInSign: 5 },
      },
    })
    const mcLon = lonFor('Capricorn', 5)
    const transit: TransitAbsLongitudes = { sun: mcLon - 1 }
    const tomorrow: TransitAbsLongitudes = { sun: mcLon - 0.1 }
    const input = {
      ...buildInput({ sky: {}, chart, nextDayShift: 0 }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectTransitAspectToNatal(input)
    const sunMc = out.find(
      (r) => r.templateId === 'transit-aspect-sun-mc-conjunction',
    )
    expect(sunMc).toBeDefined()
    expect(sunMc!.priority).toBe(10)
  })

  it('Given the dsc/ic angle pair, should drop silently even when the geometric aspect lands', () => {
    const chart = buildChart({
      angles: {
        asc: { sign: 'Aries', degreeInSign: 0 },
        mc: { sign: 'Capricorn', degreeInSign: 0 },
        dsc: { sign: 'Libra', degreeInSign: 5 },
        ic: { sign: 'Cancer', degreeInSign: 0 },
      },
    })
    const dscLon = lonFor('Libra', 5)
    const transit: TransitAbsLongitudes = { sun: dscLon - 0.5 }
    const tomorrow: TransitAbsLongitudes = { sun: dscLon + 0.5 }
    const input = {
      ...buildInput({ sky: {}, chart, nextDayShift: 0 }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectTransitAspectToNatal(input)
    const dscRow = out.find((r) => r.templateId.includes('dsc'))
    expect(dscRow).toBeUndefined()
  })

  it('Given a historical half-tier chart, should fail closed', () => {
    const chart = buildChart({
      tier: 'half',
      housesReliable: false,
      angles: null,
      positions: {
        mercury: positionAt('Gemini', 5, 6, false),
      },
    })
    const transit: TransitAbsLongitudes = { sun: lonFor('Gemini', 4) }
    const tomorrow: TransitAbsLongitudes = { sun: lonFor('Gemini', 4.9) }
    const input = {
      ...buildInput({ sky: {}, chart, nextDayShift: 0 }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectTransitAspectToNatal(input)
    const row = out.find(
      (r) => r.templateId === 'transit-aspect-sun-mercury-conjunction',
    )
    expect(row).toBeUndefined()
  })

  it('Given a Sun applying aspect with a clean linearisation, should project ISO windowStart/windowEnd around exactAt', () => {
    const chart = buildChart({
      housesReliable: true,
      positions: {
        mercury: positionAt('Gemini', 5, 6, false),
      },
    })
    const transit: TransitAbsLongitudes = { sun: lonFor('Gemini', 4) }
    const tomorrow: TransitAbsLongitudes = { sun: lonFor('Gemini', 4.9) }
    const input = {
      ...buildInput({
        sky: {},
        chart,
        nextDayShift: 0,
        now: new Date('2026-04-15T12:00:00Z'),
      }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectTransitAspectToNatal(input)
    const row = out.find(
      (r) => r.templateId === 'transit-aspect-sun-mercury-conjunction',
    )
    expect(row).toBeDefined()
    const ctx = row!.contextJson as {
      windowStart: string | null
      windowEnd: string | null
      exactAt: string | null
    }
    expect(ctx.exactAt).not.toBeNull()
    expect(ctx.windowStart).not.toBeNull()
    expect(ctx.windowEnd).not.toBeNull()
    const exactMs = Date.parse(ctx.exactAt!)
    const startMs = Date.parse(ctx.windowStart!)
    const endMs = Date.parse(ctx.windowEnd!)
    expect(exactMs - Date.parse('2026-04-15T12:00:00Z')).toBeGreaterThan(
      0.9 * 86_400_000,
    )
    expect(exactMs - Date.parse('2026-04-15T12:00:00Z')).toBeLessThan(
      1.3 * 86_400_000,
    )
    expect(endMs - exactMs).toBeCloseTo(exactMs - startMs, -5)
    expect(endMs - exactMs).toBeGreaterThan(3 * 86_400_000)
    expect(endMs - exactMs).toBeLessThan(4 * 86_400_000)
  })

  it('Given a Moon-as-transit aspect, should collapse the window to a single calendar day', () => {
    const chart = buildChart({
      housesReliable: true,
      positions: {
        sun: positionAt('Gemini', 5, 5, false),
      },
    })
    const sunLon = lonFor('Gemini', 5)
    const transit: TransitAbsLongitudes = { moon: sunLon + 0.5 }
    const tomorrow: TransitAbsLongitudes = { moon: sunLon + 13.5 }
    const input = {
      ...buildInput({
        sky: {},
        chart,
        nextDayShift: 0,
        now: new Date('2026-04-15T12:00:00Z'),
      }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectTransitAspectToNatal(input)
    const row = out.find(
      (r) => r.templateId === 'transit-aspect-moon-sun-conjunction',
    )
    expect(row).toBeDefined()
    const ctx = row!.contextJson as {
      windowStart: string | null
      windowEnd: string | null
      exactAt: string | null
    }
    expect(ctx.exactAt).not.toBeNull()
    expect(ctx.windowStart).not.toBeNull()
    expect(ctx.windowEnd).not.toBeNull()
    const exactDay = ctx.exactAt!.slice(0, 10)
    expect(ctx.windowStart!.slice(0, 10)).toBe(exactDay)
    expect(ctx.windowEnd!.slice(0, 10)).toBe(exactDay)
  })
})
