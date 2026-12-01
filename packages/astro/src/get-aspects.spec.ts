import { describe, it, expect } from 'vitest'
import { getAspects, DEFAULT_ASPECT_ORBS } from './get-aspects'
import type { NatalChart, PlanetKey } from './types'

const buildChart = (
  longitudes: Partial<Record<PlanetKey, number>>,
  options?: { withAngles?: boolean },
): NatalChart => {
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
  const ALL: readonly PlanetKey[] = [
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
  ]
  const positions = {} as NatalChart['positions']
  for (const key of ALL) {
    const lon = longitudes[key] ?? 0
    const wrapped = ((lon % 360) + 360) % 360
    const idx = Math.floor(wrapped / 30)
    positions[key] = {
      sign: ZODIAC[idx] ?? 'Aries',
      degreeInSign: wrapped - idx * 30,
      house: options?.withAngles ? 1 : null,
      uncertain: false,
    }
  }
  const angles = options?.withAngles
    ? {
        asc: { sign: 'Aries' as string, degreeInSign: 0 },
        mc: { sign: 'Capricorn' as string, degreeInSign: 0 },
        dsc: { sign: 'Libra' as string, degreeInSign: 0 },
        ic: { sign: 'Cancer' as string, degreeInSign: 0 },
      }
    : null
  return {
    positions,
    angles,
    moonPhase: null,
    housesReliable: !!options?.withAngles,
    tier: options?.withAngles ? 'full' : 'half',
    cuspUncertainBodies: [],
    chartIntegrity: 'ok',
  }
}

describe('[getAspects] aspect detection', () => {
  it('Given transit Sun exactly conjunct natal Moon, should detect a conjunction at 0° separation', () => {
    const chart = buildChart({ moon: 100 })
    const result = getAspects({ sun: 100 }, chart)

    const sunMoon = result.find(
      (a) =>
        a.transitPlanet === 'sun' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'moon',
    )
    expect(sunMoon).toBeDefined()
    expect(sunMoon?.aspectType).toBe('conjunction')
    expect(sunMoon?.separation).toBeCloseTo(0, 6)
  })

  it('Given a transit body 90° from a natal body, should detect a square', () => {
    const chart = buildChart({ moon: 0 })
    const result = getAspects({ sun: 90 }, chart)

    const sunMoon = result.find(
      (a) =>
        a.transitPlanet === 'sun' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'moon',
    )
    expect(sunMoon?.aspectType).toBe('square')
    expect(sunMoon?.separation).toBeCloseTo(0, 6)
  })

  it('Given a transit body 180° from a natal body, should detect an opposition', () => {
    const chart = buildChart({ moon: 0 })
    const result = getAspects({ sun: 180 }, chart)
    const sunMoon = result.find(
      (a) =>
        a.transitPlanet === 'sun' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'moon',
    )
    expect(sunMoon?.aspectType).toBe('opposition')
  })

  it('Given a transit body 60° from a natal body, should detect a sextile', () => {
    const chart = buildChart({ moon: 30 })
    const result = getAspects({ sun: 90 }, chart)
    const sunMoon = result.find(
      (a) =>
        a.transitPlanet === 'sun' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'moon',
    )
    expect(sunMoon?.aspectType).toBe('sextile')
  })

  it('Given a transit body 120° from a natal body, should detect a trine', () => {
    const chart = buildChart({ moon: 0 })
    const result = getAspects({ sun: 120 }, chart)
    const sunMoon = result.find(
      (a) =>
        a.transitPlanet === 'sun' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'moon',
    )
    expect(sunMoon?.aspectType).toBe('trine')
  })

  it('Given a separation just outside the default major orb, should NOT emit an aspect', () => {
    const chart = buildChart({ jupiter: 0 })
    const result = getAspects({ sun: 93.5 }, chart)
    const sunJup = result.find(
      (a) =>
        a.transitPlanet === 'sun' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'jupiter',
    )
    expect(sunJup).toBeUndefined()
  })

  it('Given a separation just inside the default major orb, should emit an aspect', () => {
    const chart = buildChart({ jupiter: 0 })
    const result = getAspects({ sun: 92.5 }, chart)
    const sunJup = result.find(
      (a) =>
        a.transitPlanet === 'sun' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'jupiter',
    )
    expect(sunJup).toBeDefined()
    expect(sunJup?.aspectType).toBe('square')
    expect(sunJup?.separation).toBeCloseTo(2.5, 6)
  })
})

describe('[getAspects] Moon-tight orb', () => {
  it('Given a 2° Moon-involved aspect, should NOT emit (tight 1° orb applies)', () => {
    const chart = buildChart({ sun: 0 })
    const result = getAspects({ moon: 92 }, chart)
    const moonSun = result.find(
      (a) =>
        a.transitPlanet === 'moon' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'sun',
    )
    expect(moonSun).toBeUndefined()
  })

  it('Given a 0.5° Moon-involved aspect, should emit', () => {
    const chart = buildChart({ sun: 0 })
    const result = getAspects({ moon: 90.5 }, chart)
    const moonSun = result.find(
      (a) =>
        a.transitPlanet === 'moon' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'sun',
    )
    expect(moonSun).toBeDefined()
    expect(moonSun?.aspectType).toBe('square')
    expect(moonSun?.orb).toBe(1)
  })

  it('Given a Moon-on-natal-Moon 2° conjunction, should NOT emit (tight 1° orb)', () => {
    const chart = buildChart({ moon: 100 })
    const result = getAspects({ moon: 102 }, chart)
    const moonMoon = result.find(
      (a) =>
        a.transitPlanet === 'moon' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'moon',
    )
    expect(moonMoon).toBeUndefined()
  })
})

describe('[getAspects] applying vs separating', () => {
  it('Given separation that shrinks tomorrow, should classify as applying', () => {
    const chart = buildChart({ jupiter: 100 })
    const result = getAspects(
      { mars: 102 },
      chart,
      { nextDayTransits: { mars: 101 } },
    )
    const marsJup = result.find(
      (a) =>
        a.transitPlanet === 'mars' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'jupiter',
    )
    expect(marsJup?.phase).toBe('applying')
    expect(marsJup?.exactInDays).toBeGreaterThan(0)
    expect(marsJup?.exactInDays).toBeCloseTo(2, 6)
  })

  it('Given separation that widens tomorrow, should classify as separating', () => {
    const chart = buildChart({ jupiter: 100 })
    const result = getAspects(
      { mars: 101 },
      chart,
      { nextDayTransits: { mars: 102 } },
    )
    const marsJup = result.find(
      (a) =>
        a.transitPlanet === 'mars' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'jupiter',
    )
    expect(marsJup?.phase).toBe('separating')
    expect(marsJup?.exactInDays).toBeLessThan(0)
    expect(marsJup?.exactInDays).toBeCloseTo(-1, 6)
  })

  it('Given a Moon-involved aspect within tight orb, should classify phase from tomorrow snapshot', () => {
    const chart = buildChart({ sun: 0 })
    const result = getAspects(
      { moon: 89.7 },
      chart,
      { nextDayTransits: { moon: 89.9 } },
    )
    const moonSun = result.find(
      (a) =>
        a.transitPlanet === 'moon' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'sun',
    )
    expect(moonSun).toBeDefined()
    expect(moonSun?.phase).toBe('applying')
    expect(moonSun?.aspectType).toBe('square')
    expect(moonSun?.orb).toBe(1)
  })

  it('Given a fast Moon that crosses exact inside the 24h window, should classify applying (not separating) via the sub-day probe', () => {
    const chart = buildChart({ sun: 0 })
    const result = getAspects(
      { moon: 89.6 },
      chart,
      { nextDayTransits: { moon: 90.4 } },
    )
    const moonSun = result.find(
      (a) =>
        a.transitPlanet === 'moon' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'sun',
    )
    expect(moonSun).toBeDefined()
    expect(moonSun?.aspectType).toBe('square')
    expect(moonSun?.phase).toBe('applying')
    expect(moonSun?.exactInDays).toBeGreaterThan(0)
    expect(moonSun?.exactInDays).toBeLessThan(1)
  })

  it('Given no nextDayTransits, should still emit aspects with default phase and no exactInDays', () => {
    const chart = buildChart({ jupiter: 100 })
    const result = getAspects({ mars: 101 }, chart)
    const marsJup = result.find(
      (a) =>
        a.transitPlanet === 'mars' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'jupiter',
    )
    expect(marsJup).toBeDefined()
    expect(marsJup?.exactInDays).toBeUndefined()
  })
})

describe('[getAspects] natal angles', () => {
  it('Given a chart with angles, should detect aspects to the angles', () => {
    const chart = buildChart({}, { withAngles: true })
    const result = getAspects({ mars: 90 }, chart)
    const marsToAsc = result.find(
      (a) =>
        a.transitPlanet === 'mars' &&
        a.natalTarget.kind === 'angle' &&
        a.natalTarget.key === 'asc',
    )
    expect(marsToAsc).toBeDefined()
    expect(marsToAsc?.aspectType).toBe('square')
  })

  it('Given a chart without angles (Half tier), should NOT emit angle aspects', () => {
    const chart = buildChart({})
    const result = getAspects({ mars: 90 }, chart)
    const angleHits = result.filter((a) => a.natalTarget.kind === 'angle')
    expect(angleHits).toHaveLength(0)
  })
})

describe('[getAspects] tightness selection', () => {
  it('Given two aspects within orb for the same pair, should keep only the tightest', () => {
    const chart = buildChart({ moon: 100 })
    const result = getAspects({ sun: 100 }, chart)
    const sunMoonRows = result.filter(
      (a) =>
        a.transitPlanet === 'sun' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'moon',
    )
    expect(sunMoonRows).toHaveLength(1)
  })
})

describe('[getAspects] custom orbs', () => {
  it('Given a 6° custom major orb, should emit aspects up to 6° wide', () => {
    const chart = buildChart({ jupiter: 0 })
    const result = getAspects(
      { saturn: 95 },
      chart,
      {
        orbs: { ...DEFAULT_ASPECT_ORBS, square: 6 },
      },
    )
    const satJup = result.find(
      (a) =>
        a.transitPlanet === 'saturn' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'jupiter',
    )
    expect(satJup).toBeDefined()
    expect(satJup?.aspectType).toBe('square')
    expect(satJup?.separation).toBeCloseTo(5, 6)
  })

  it('Given moonInvolved wider than the per-aspect-type orb, should use moonInvolved (literal replacement, not Math.min clamp)', () => {
    const chart = buildChart({ sun: 0 })
    const result = getAspects(
      { moon: 2 },
      chart,
      {
        orbs: {
          ...DEFAULT_ASPECT_ORBS,
          conjunction: 1,
          moonInvolved: 3,
        },
      },
    )
    const moonSun = result.find(
      (a) =>
        a.transitPlanet === 'moon' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'sun',
    )
    expect(moonSun).toBeDefined()
    expect(moonSun?.aspectType).toBe('conjunction')
    expect(moonSun?.separation).toBeCloseTo(2, 6)
    expect(moonSun?.orb).toBe(3)
  })
})

describe('[getAspects] phase: unknown when nextDayTransits is absent', () => {
  it('Given no nextDayTransits, should emit phase: "unknown" with no exactInDays property', () => {
    const chart = buildChart({ jupiter: 100 })
    const result = getAspects({ mars: 101 }, chart)
    const marsJup = result.find(
      (a) =>
        a.transitPlanet === 'mars' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'jupiter',
    )
    expect(marsJup).toBeDefined()
    expect(marsJup?.phase).toBe('unknown')
    expect(Object.prototype.hasOwnProperty.call(marsJup, 'exactInDays')).toBe(false)
  })

  it('Given nextDayTransits IS provided, phase should remain applying or separating (regression: no leak of unknown)', () => {
    const chart = buildChart({ jupiter: 100 })
    const result = getAspects(
      { mars: 102 },
      chart,
      { nextDayTransits: { mars: 101 } },
    )
    const marsJup = result.find(
      (a) =>
        a.transitPlanet === 'mars' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'jupiter',
    )
    expect(marsJup?.phase).toBe('applying')
  })
})

describe('[getAspects] directional transit-to-natal pairs', () => {
  it('Given both transit Mars and transit Mercury contact the other natal body, should emit both ordered directions', () => {
    const chart = buildChart({ mars: 100, mercury: 102 })
    const result = getAspects(
      { mars: 103, mercury: 99 },
      chart,
      { nextDayTransits: { mars: 103.5, mercury: 99.5 } },
    )
    const marsMercuryRows = result.filter(
      (a) =>
        a.natalTarget.kind === 'planet' &&
        ((a.transitPlanet === 'mars' && a.natalTarget.key === 'mercury') ||
          (a.transitPlanet === 'mercury' && a.natalTarget.key === 'mars')),
    )
    expect(marsMercuryRows).toHaveLength(2)
    expect(
      marsMercuryRows.map((row) =>
        row.natalTarget.kind === 'planet'
          ? `${row.transitPlanet}:${row.natalTarget.key}`
          : '',
      ),
    ).toEqual(['mercury:mars', 'mars:mercury'])
  })

  it('Given only the slower body in transitPositions, should fall back to the non-canonical direction so partial-input callers still get the aspect', () => {
    const chart = buildChart({ moon: 100 })
    const result = getAspects({ sun: 100 }, chart)
    const sunMoon = result.find(
      (a) =>
        a.transitPlanet === 'sun' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'moon',
    )
    expect(sunMoon).toBeDefined()
    expect(sunMoon?.aspectType).toBe('conjunction')
  })

  it('Given a same-body pairing (transit Sun ↔ natal Sun), should always emit (no mirror direction exists, and getWeeklyTransits depends on the engine surfacing returns like this — see get-weekly-transits.spec.ts)', () => {
    const chart = buildChart({ sun: 100 })
    const result = getAspects({ sun: 100 }, chart)
    const sunSun = result.find(
      (a) =>
        a.transitPlanet === 'sun' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'sun',
    )
    expect(sunSun).toBeDefined()
    expect(sunSun?.aspectType).toBe('conjunction')
    expect(sunSun?.separation).toBeCloseTo(0, 6)
  })

  it('Given a faster-direction aspect that is genuinely out of orb (transit Moon nowhere near natal Sun) while the slower-direction aspect IS in orb (transit Sun exactly conjunct natal Moon), should emit the slower-direction row instead of dropping it unconditionally', () => {
    const chart = buildChart({ sun: 100, moon: 100 })
    const result = getAspects({ sun: 100, moon: 250 }, chart)

    const moonOnSun = result.find(
      (a) =>
        a.transitPlanet === 'moon' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'sun',
    )
    expect(moonOnSun).toBeUndefined()

    const sunOnMoon = result.find(
      (a) =>
        a.transitPlanet === 'sun' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'moon',
    )
    expect(sunOnMoon).toBeDefined()
    expect(sunOnMoon?.aspectType).toBe('conjunction')
    expect(sunOnMoon?.separation).toBeCloseTo(0, 6)
  })

  it('Given both directions of a cross-pair genuinely in orb, should preserve both distinct events', () => {
    const chart = buildChart({ sun: 100, moon: 100 })
    const result = getAspects({ sun: 100, moon: 101 }, chart)
    const sunMoonRows = result.filter(
      (a) =>
        a.natalTarget.kind === 'planet' &&
        ((a.transitPlanet === 'sun' && a.natalTarget.key === 'moon') ||
          (a.transitPlanet === 'moon' && a.natalTarget.key === 'sun')),
    )
    expect(sunMoonRows).toHaveLength(2)
    expect(sunMoonRows.map((row) => row.transitPlanet)).toEqual(['sun', 'moon'])
  })
})

describe('[getAspects] partial persisted natal charts', () => {
  const build7BodyChart = (): NatalChart => {
    const chart = buildChart({ moon: 100 })
    const positions = { ...chart.positions } as Record<string, unknown>
    delete positions.uranus
    delete positions.neptune
    delete positions.pluto
    return {
      ...chart,
      positions: positions as NatalChart['positions'],
    }
  }

  it('Given a natal chart missing uranus/neptune/pluto (older 7-body engine), should not throw and should still return the present bodies’ aspects', () => {
    const chart = build7BodyChart()

    expect(() => getAspects({ sun: 100, uranus: 100 }, chart)).not.toThrow()

    const result = getAspects({ sun: 100, uranus: 100 }, chart)
    const sunMoon = result.find(
      (a) =>
        a.transitPlanet === 'sun' &&
        a.natalTarget.kind === 'planet' &&
        a.natalTarget.key === 'moon',
    )
    expect(sunMoon).toBeDefined()
    expect(sunMoon?.aspectType).toBe('conjunction')

    const anyMissingNatal = result.some(
      (a) =>
        a.natalTarget.kind === 'planet' &&
        (a.natalTarget.key === 'uranus' ||
          a.natalTarget.key === 'neptune' ||
          a.natalTarget.key === 'pluto'),
    )
    expect(anyMissingNatal).toBe(false)
  })

  it('Given a natal position with a malformed sign/degree, should skip that body instead of throwing', () => {
    const chart = buildChart({ moon: 100 })
    const positions = { ...chart.positions } as Record<string, unknown>
    positions.venus = { sign: 123, degreeInSign: null, house: null, uncertain: false }
    const malformed: NatalChart = {
      ...chart,
      positions: positions as NatalChart['positions'],
    }

    expect(() => getAspects({ sun: 100, venus: 100 }, malformed)).not.toThrow()
    const result = getAspects({ sun: 100, venus: 100 }, malformed)
    const anyVenusNatal = result.some(
      (a) => a.natalTarget.kind === 'planet' && a.natalTarget.key === 'venus',
    )
    expect(anyVenusNatal).toBe(false)
  })
})
