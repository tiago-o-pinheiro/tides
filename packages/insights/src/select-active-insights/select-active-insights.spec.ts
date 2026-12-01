import { describe, expect, it } from 'vitest'
import { selectActiveInsights } from './select-active-insights'
import { buildChart, buildInput, lonFor, positionAt } from './test-fixtures'
import type { TransitAbsLongitudes } from '@tides/astro'

describe('[selectActiveInsights] integration', () => {
  it('Given a Pisces moon, Sun in Taurus, and Mercury Rx mid-station for a known chart, should return at least 3 active rows in selector order', () => {
    const chart = buildChart({
      housesReliable: true,
      tier: 'full',
      positions: {
        sun: positionAt('Taurus', 5, 1, false),
        moon: positionAt('Cancer', 12, 1, false),
        mercury: positionAt('Gemini', 8, 1, false),
        venus: positionAt('Aries', 20, 1, false),
        mars: positionAt('Leo', 15, 1, false),
      },
    })
    const transit: TransitAbsLongitudes = {
      sun: lonFor('Taurus', 7),
      moon: lonFor('Pisces', 10),
      mercury: lonFor('Gemini', 5),
      venus: lonFor('Taurus', 25),
      mars: lonFor('Leo', 8),
      jupiter: lonFor('Capricorn', 3),
      saturn: lonFor('Virgo', 22),
    }
    const tomorrow: TransitAbsLongitudes = {
      sun: lonFor('Taurus', 8),
      moon: lonFor('Pisces', 22),
      mercury: lonFor('Gemini', 4),
      venus: lonFor('Taurus', 26),
      mars: lonFor('Leo', 9),
      jupiter: lonFor('Capricorn', 3.05),
      saturn: lonFor('Virgo', 22.05),
    }
    const input = {
      ...buildInput({
        sky: {
          sun: { sign: 'Taurus', degree: 7 },
          moon: { sign: 'Pisces', degree: 10 },
          mercury: { sign: 'Gemini', degree: 5 },
          venus: { sign: 'Taurus', degree: 25 },
          mars: { sign: 'Leo', degree: 8 },
        },
        chart,
        nextDayShift: 0,
        mercuryStation: 'mid-rx' as const,
      }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectActiveInsights(input)
    expect(out.length).toBeGreaterThanOrEqual(3)
    const ids = out.map((r) => r.templateId)
    expect(ids).toContain('current-moon-mood-pisces')
    expect(ids).toContain('seasonal-sun-taurus')
    expect(ids).toContain('mercury-retrograde-mid-rx')
  })

  it('Given chart=null, should surface no astrology insights', () => {
    const input = buildInput({
      sky: {
        sun: { sign: 'Taurus', degree: 7 },
        moon: { sign: 'Pisces', degree: 10 },
        mercury: { sign: 'Gemini', degree: 5 },
        venus: { sign: 'Taurus', degree: 25 },
        mars: { sign: 'Leo', degree: 8 },
      },
      chart: null,
    })
    const out = selectActiveInsights(input)
    expect(out).toEqual([])
  })

  it("Given a prior-day surface for current-moon-mood-pisces, should still surface today (date-shifted eventKey)", () => {
    const recent = [
      {
        eventKey: 'current-moon-mood-pisces@2026-04-14',
        templateId: 'current-moon-mood-pisces',
        phase: null,
        at: new Date('2026-04-14T12:00:00Z'),
      },
    ]
    const input = buildInput({
      sky: {
        moon: { sign: 'Pisces', degree: 5 },
        sun: { sign: 'Taurus', degree: 5 },
      },
      now: new Date('2026-04-15T12:00:00Z'),
      recentSurfaces: recent,
    })
    const out = selectActiveInsights(input)
    const ids = out.map((r) => r.templateId)
    expect(ids).toContain('current-moon-mood-pisces')
    expect(ids).toContain('seasonal-sun-taurus')
    const moonRow = out.find((r) => r.templateId === 'current-moon-mood-pisces')
    expect(moonRow?.eventKey).toBe('current-moon-mood-pisces@2026-04-15')
  })

  it("Given today's own surface for current-moon-mood-pisces (same calendar day), should still surface it (occupancy is cooldown-exempt)", () => {
    const recent = [
      {
        eventKey: 'current-moon-mood-pisces@2026-04-15',
        templateId: 'current-moon-mood-pisces',
        phase: null,
        at: new Date('2026-04-15T05:00:00Z'),
      },
    ]
    const input = buildInput({
      sky: {
        moon: { sign: 'Pisces', degree: 5 },
        sun: { sign: 'Taurus', degree: 5 },
      },
      now: new Date('2026-04-15T12:00:00Z'),
      recentSurfaces: recent,
    })
    const out = selectActiveInsights(input)
    const ids = out.map((r) => r.templateId)
    expect(ids).toContain('current-moon-mood-pisces')
    expect(ids).toContain('seasonal-sun-taurus')
  })

  it('Given a Saturn-conjunct-Sun aspect in orb on a Full chart, should be filtered by the free-tier gate while other free-tier insights still fire', () => {
    const chart = buildChart({
      housesReliable: true,
      tier: 'full',
      positions: {
        sun: positionAt('Taurus', 5, 1, false),
      },
    })
    const transit: TransitAbsLongitudes = {
      sun: lonFor('Taurus', 7),
      saturn: lonFor('Taurus', 4),
      moon: lonFor('Pisces', 10),
    }
    const tomorrow: TransitAbsLongitudes = {
      sun: lonFor('Taurus', 8),
      saturn: lonFor('Taurus', 4.9),
      moon: lonFor('Pisces', 22),
    }
    const input = {
      ...buildInput({
        sky: {
          sun: { sign: 'Taurus', degree: 7 },
          moon: { sign: 'Pisces', degree: 10 },
        },
        chart,
        nextDayShift: 0,
      }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectActiveInsights(input)
    const ids = out.map((r) => r.templateId)
    expect(ids.find((id) => id.includes('saturn'))).toBeUndefined()
    expect(ids).toContain('current-moon-mood-pisces')
    expect(ids).toContain('seasonal-sun-taurus')
  })

  it('Given an inner-planet occupancy row already in recentSurfaces within 14 days, should still retain it (state, not event)', () => {
    const recent = [
      {
        eventKey: 'inner-planet-venus-in-cancer',
        templateId: 'inner-planet-venus-in-cancer',
        phase: 'mid',
        at: new Date('2026-05-25T12:00:00Z'),
      },
    ]
    const input = buildInput({
      sky: {
        moon: { sign: 'Pisces', degree: 5 },
        sun: { sign: 'Taurus', degree: 5 },
        venus: { sign: 'Cancer', degree: 13.5 },
      },
      now: new Date('2026-05-30T12:00:00Z'),
      recentSurfaces: recent,
    })
    const out = selectActiveInsights(input)
    const ids = out.map((r) => r.templateId)
    expect(ids).toContain('inner-planet-venus-in-cancer')
  })

  it('Given a transit-aspect row already in recentSurfaces within 14 days, should retain it while the contact is live', () => {
    const chart = buildChart({
      housesReliable: true,
      tier: 'full',
      positions: {
        sun: positionAt('Taurus', 5, 1, false),
      },
    })
    const transit: TransitAbsLongitudes = {
      mercury: lonFor('Taurus', 4),
    }
    const tomorrow: TransitAbsLongitudes = {
      mercury: lonFor('Taurus', 4.5),
    }
    const recent = [
      {
        eventKey: 'transit-aspect-mercury-sun-conjunction',
        templateId: 'transit-aspect-mercury-sun-conjunction',
        phase: 'applying',
        at: new Date('2026-04-12T12:00:00Z'),
      },
    ]
    const input = {
      ...buildInput({
        sky: {},
        chart,
        nextDayShift: 0,
        recentSurfaces: recent,
        now: new Date('2026-04-15T12:00:00Z'),
      }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectActiveInsights(input)
    const applying = out.find(
      (r) =>
        r.templateId === 'transit-aspect-mercury-sun-conjunction' &&
        r.phase === 'applying',
    )
    expect(applying).toBeDefined()
  })

  it('Given a surface 8 days earlier across an ISO-week boundary, should retain the applying aspect while it remains live', () => {
    const chart = buildChart({
      housesReliable: true,
      tier: 'full',
      positions: {
        sun: positionAt('Taurus', 5, 1, false),
      },
    })
    const transit: TransitAbsLongitudes = {
      mercury: lonFor('Taurus', 4),
    }
    const tomorrow: TransitAbsLongitudes = {
      mercury: lonFor('Taurus', 4.5),
    }
    const recent = [
      {
        eventKey: 'transit-aspect-mercury-sun-conjunction',
        templateId: 'transit-aspect-mercury-sun-conjunction',
        phase: 'applying',
        at: new Date('2026-04-26T12:00:00Z'),
      },
    ]
    const input = {
      ...buildInput({
        sky: {},
        chart,
        nextDayShift: 0,
        recentSurfaces: recent,
        now: new Date('2026-05-04T12:00:00Z'),
      }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectActiveInsights(input)
    const applying = out.find(
      (r) =>
        r.templateId === 'transit-aspect-mercury-sun-conjunction' &&
        r.phase === 'applying',
    )
    expect(applying).toBeDefined()
  })

  it('Given the same templateId in the opposite phase, the separating variant is not suppressed by an applying-phase surface', () => {
    const chart = buildChart({
      housesReliable: true,
      tier: 'full',
      positions: {
        sun: positionAt('Taurus', 5, 1, false),
      },
    })
    const transit: TransitAbsLongitudes = {
      mercury: lonFor('Taurus', 7),
    }
    const tomorrow: TransitAbsLongitudes = {
      mercury: lonFor('Taurus', 7.9),
    }
    const recent = [
      {
        eventKey: 'transit-aspect-mercury-sun-conjunction',
        templateId: 'transit-aspect-mercury-sun-conjunction',
        phase: 'applying',
        at: new Date('2026-04-26T12:00:00Z'),
      },
    ]
    const input = {
      ...buildInput({
        sky: {},
        chart,
        nextDayShift: 0,
        recentSurfaces: recent,
        now: new Date('2026-05-04T12:00:00Z'),
      }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectActiveInsights(input)
    const sep = out.find(
      (r) =>
        r.templateId === 'transit-aspect-mercury-sun-conjunction' &&
        r.phase === 'separating',
    )
    expect(sep).toBeDefined()
  })

  it('Given a matching surface 15 days earlier, the cooldown has expired and the applying aspect surfaces again', () => {
    const chart = buildChart({
      housesReliable: true,
      tier: 'full',
      positions: {
        sun: positionAt('Taurus', 5, 1, false),
      },
    })
    const transit: TransitAbsLongitudes = {
      mercury: lonFor('Taurus', 4),
    }
    const tomorrow: TransitAbsLongitudes = {
      mercury: lonFor('Taurus', 4.5),
    }
    const recent = [
      {
        eventKey: 'transit-aspect-mercury-sun-conjunction',
        templateId: 'transit-aspect-mercury-sun-conjunction',
        phase: 'applying',
        at: new Date('2026-04-19T12:00:00Z'),
      },
    ]
    const input = {
      ...buildInput({
        sky: {},
        chart,
        nextDayShift: 0,
        recentSurfaces: recent,
        now: new Date('2026-05-04T12:00:00Z'),
      }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectActiveInsights(input)
    const applying = out.find(
      (r) =>
        r.templateId === 'transit-aspect-mercury-sun-conjunction' &&
        r.phase === 'applying',
    )
    expect(applying).toBeDefined()
  })

  it('Given a prior applying-phase surface, should retain the live separating phase of the same contact', () => {
    const chart = buildChart({
      housesReliable: true,
      tier: 'full',
      positions: {
        sun: positionAt('Taurus', 5, 1, false),
      },
    })
    const transit: TransitAbsLongitudes = {
      mercury: lonFor('Taurus', 7),
    }
    const tomorrow: TransitAbsLongitudes = {
      mercury: lonFor('Taurus', 7.9),
    }
    const recent = [
      {
        eventKey: 'transit-aspect-mercury-sun-conjunction@2026-W16',
        templateId: 'transit-aspect-mercury-sun-conjunction',
        phase: 'applying',
        at: new Date('2026-04-12T12:00:00Z'),
      },
    ]
    const input = {
      ...buildInput({
        sky: {},
        chart,
        nextDayShift: 0,
        recentSurfaces: recent,
        now: new Date('2026-04-15T12:00:00Z'),
      }),
      transitAbsLongitudes: transit,
      nextDayTransits: tomorrow,
    }
    const out = selectActiveInsights(input)
    const sep = out.find(
      (r) =>
        r.templateId === 'transit-aspect-mercury-sun-conjunction' &&
        r.phase === 'separating',
    )
    expect(sep).toBeDefined()
  })

  it('Given a Mercury retrograde phase already surfaced in the current cycle, should retain it while the phase is active', () => {
    const input = buildInput({
      sky: { mercury: { sign: 'Aries', degree: 5 } },
      mercuryStation: 'mid-rx',
      now: new Date('2026-04-15T12:00:00Z'),
      recentSurfaces: [
        {
          eventKey: 'mercury-retrograde-mid-rx@2026-0',
          templateId: 'mercury-retrograde-mid-rx',
          phase: 'mid-rx',
          at: new Date('2026-04-14T12:00:00Z'),
        },
      ],
    })

    expect(selectActiveInsights(input).map((row) => row.templateId)).toContain(
      'mercury-retrograde-mid-rx',
    )
  })

  it('Given a lunation contact already surfaced in its active window, should retain it while the contact is live', () => {
    const chart = buildChart({
      positions: { sun: positionAt('Taurus', 5, 1, false) },
    })
    const input = buildInput({
      sky: {},
      chart,
      now: new Date('2026-04-15T12:00:00Z'),
      lunation: {
        event: 'full-moon',
        dateUTC: '2026-04-15T18:00:00.000Z',
        absLongitude: lonFor('Taurus', 5),
        isEclipse: false,
      },
      recentSurfaces: [
        {
          eventKey: 'lunar-event-full-moon-on-natal-sun@2026-04-15',
          templateId: 'lunar-event-full-moon-on-natal-sun',
          phase: null,
          at: new Date('2026-04-14T12:00:00Z'),
        },
      ],
    })

    expect(selectActiveInsights(input).map((row) => row.templateId)).toContain(
      'lunar-event-full-moon-on-natal-sun',
    )
  })

  it('Given one live contact across consecutive days, should serve it on every day in the interval', () => {
    const chart = buildChart({
      housesReliable: true,
      tier: 'full',
      positions: { sun: positionAt('Taurus', 5, 1, false) },
    })
    const recentSurfaces = [
      {
        eventKey: 'transit-aspect-mercury-sun-conjunction',
        templateId: 'transit-aspect-mercury-sun-conjunction',
        phase: 'applying',
        at: new Date('2026-04-13T12:00:00Z'),
      },
    ]

    const servedDays = [13, 14, 15].filter((day) => {
      const input = {
        ...buildInput({
          sky: {},
          chart,
          nextDayShift: 0,
          recentSurfaces,
          now: new Date(`2026-04-${day}T12:00:00Z`),
        }),
        transitAbsLongitudes: { mercury: lonFor('Taurus', 4) },
        nextDayTransits: { mercury: lonFor('Taurus', 4.5) },
      }
      return selectActiveInsights(input).some(
        (row) => row.templateId === 'transit-aspect-mercury-sun-conjunction',
      )
    })

    expect(servedDays).toEqual([13, 14, 15])
  })
})
