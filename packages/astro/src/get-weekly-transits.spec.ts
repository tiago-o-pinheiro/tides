import { describe, it, expect } from 'vitest'
import { getWeeklyTransits } from './get-weekly-transits'
import type { NatalChart, PlanetKey } from './types'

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

const ALL_KEYS: readonly PlanetKey[] = [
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

const buildChart = (
  longitudes: Partial<Record<PlanetKey, number>>,
): NatalChart => {
  const positions = {} as NatalChart['positions']
  for (const key of ALL_KEYS) {
    const lon = longitudes[key] ?? 200
    const wrapped = ((lon % 360) + 360) % 360
    const idx = Math.floor(wrapped / 30)
    positions[key] = {
      sign: ZODIAC[idx] ?? 'Aries',
      degreeInSign: wrapped - idx * 30,
      house: null,
      uncertain: false,
    }
  }
  return {
    positions,
    angles: null,
    moonPhase: null,
    housesReliable: false,
    tier: 'half',
    cuspUncertainBodies: [],
    chartIntegrity: 'ok',
  }
}

const findVenusToSun = (
  candidates: ReturnType<typeof getWeeklyTransits>,
) =>
  candidates.find(
    (c) =>
      c.transitPlanet === 'venus' &&
      c.natalTarget.kind === 'planet' &&
      c.natalTarget.key === 'sun' &&
      c.aspectType === 'conjunction',
  )

describe('[getWeeklyTransits] exact perfection inside the window', () => {
  it('Given transit Venus perfecting a conjunction to natal Sun mid-week, should resolve exactAt with peaksThisWeek=true', () => {
    const start = new Date(Date.UTC(2024, 2, 1, 12, 0))
    const end = new Date(Date.UTC(2024, 2, 8, 12, 0))
    const chart = buildChart({ sun: 321.4 })

    const candidates = getWeeklyTransits({
      natalChart: chart,
      start,
      end,
    })

    const venusSun = findVenusToSun(candidates)
    expect(venusSun).toBeDefined()
    expect(venusSun?.peaksThisWeek).toBe(true)
    expect(venusSun?.phase).toBe('applying')
    expect(venusSun?.exactAt).not.toBeNull()

    const exactMs = new Date(venusSun!.exactAt!).getTime()
    expect(exactMs).toBeGreaterThanOrEqual(Date.UTC(2024, 2, 4, 12, 0))
    expect(exactMs).toBeLessThanOrEqual(Date.UTC(2024, 2, 5, 12, 0))
    expect(venusSun!.tightness).toBeLessThan(1.5)
  })
})

describe('[getWeeklyTransits] exact perfection outside the window', () => {
  it('Given an aspect whose exact predates the window (separating), should return exactAt=null and peaksThisWeek=false', () => {
    const start = new Date(Date.UTC(2024, 2, 5, 18, 0))
    const end = new Date(Date.UTC(2024, 2, 12, 18, 0))
    const chart = buildChart({ sun: 321.4 })

    const candidates = getWeeklyTransits({
      natalChart: chart,
      start,
      end,
    })

    const venusSun = findVenusToSun(candidates)
    expect(venusSun).toBeDefined()
    expect(venusSun?.peaksThisWeek).toBe(false)
    expect(venusSun?.exactAt).toBeNull()
    expect(venusSun?.phase).toBe('separating')
  })

  it('Given an aspect whose exact falls just after the window (applying), should return exactAt=null and peaksThisWeek=false', () => {
    const start = new Date(Date.UTC(2024, 2, 1, 12, 0))
    const end = new Date(Date.UTC(2024, 2, 8, 12, 0))
    const chart = buildChart({ sun: 326.3 })

    const candidates = getWeeklyTransits({
      natalChart: chart,
      start,
      end,
    })

    const venusSun = findVenusToSun(candidates)
    expect(venusSun).toBeDefined()
    expect(venusSun?.peaksThisWeek).toBe(false)
    expect(venusSun?.exactAt).toBeNull()
    expect(venusSun?.phase).toBe('applying')
  })
})

describe('[getWeeklyTransits] half-open week boundary', () => {
  const chart = buildChart({ sun: 321.4 })
  const PERFECTION = Date.UTC(2024, 2, 5, 0, 0)

  it('Given a transit perfecting mid-week, should peak in exactly the week that contains it, not the adjacent weeks', () => {
    const weeks: readonly [number, number][] = [
      [Date.UTC(2024, 1, 23, 12, 0), Date.UTC(2024, 2, 1, 12, 0)],
      [Date.UTC(2024, 2, 1, 12, 0), Date.UTC(2024, 2, 8, 12, 0)],
      [Date.UTC(2024, 2, 8, 12, 0), Date.UTC(2024, 2, 15, 12, 0)],
    ]

    const peaked = weeks.map(([s, e]) => {
      const candidates = getWeeklyTransits({
        natalChart: chart,
        start: new Date(s),
        end: new Date(e),
      })
      return findVenusToSun(candidates)?.peaksThisWeek === true
    })

    expect(peaked).toEqual([false, true, false])
  })

  it('Given a window ending exactly at the perfection instant, should exclude it (half-open [start, end))', () => {
    const candidates = getWeeklyTransits({
      natalChart: chart,
      start: new Date(Date.UTC(2024, 2, 1, 12, 0)),
      end: new Date(PERFECTION),
    })

    const venusSun = findVenusToSun(candidates)
    expect(venusSun).toBeDefined()
    expect(venusSun?.peaksThisWeek).toBe(false)
    expect(venusSun?.exactAt).toBeNull()
  })

  it('Given the very next window starting at the perfection instant, should not double-count it as a peak', () => {
    const before = getWeeklyTransits({
      natalChart: chart,
      start: new Date(Date.UTC(2024, 2, 1, 12, 0)),
      end: new Date(PERFECTION),
    })
    const after = getWeeklyTransits({
      natalChart: chart,
      start: new Date(PERFECTION),
      end: new Date(Date.UTC(2024, 2, 12, 0, 0)),
    })

    const peakedBefore = findVenusToSun(before)?.peaksThisWeek === true
    const peakedAfter = findVenusToSun(after)?.peaksThisWeek === true
    expect(peakedBefore && peakedAfter).toBe(false)
  })

  it('Given a window ending just after the perfection instant, should still capture the in-window peak', () => {
    const candidates = getWeeklyTransits({
      natalChart: chart,
      start: new Date(Date.UTC(2024, 2, 1, 12, 0)),
      end: new Date(PERFECTION + 60_000),
    })

    const venusSun = findVenusToSun(candidates)
    expect(venusSun?.peaksThisWeek).toBe(true)
    expect(venusSun?.exactAt).toBe(new Date(PERFECTION).toISOString())
  })
})

describe('[getWeeklyTransits] body handling', () => {
  it('Should never emit a transiting-Moon candidate', () => {
    const start = new Date(Date.UTC(2024, 2, 1, 12, 0))
    const end = new Date(Date.UTC(2024, 2, 8, 12, 0))
    const chart = buildChart({ sun: 321.4, moon: 10, mercury: 50 })

    const candidates = getWeeklyTransits({
      natalChart: chart,
      start,
      end,
    })

    expect(candidates.every((c) => c.transitPlanet !== 'moon')).toBe(true)
  })

  it('Should keep slow bodies (Saturn/outers) as transit candidates when in orb', () => {
    const start = new Date(Date.UTC(2024, 2, 1, 12, 0))
    const end = new Date(Date.UTC(2024, 2, 8, 12, 0))
    const chart = buildChart({ saturn: 340 })

    const candidates = getWeeklyTransits({
      natalChart: chart,
      start,
      end,
    })

    const saturnHit = candidates.find(
      (c) =>
        c.transitPlanet === 'saturn' &&
        c.natalTarget.kind === 'planet' &&
        c.natalTarget.key === 'saturn',
    )
    expect(saturnHit).toBeDefined()
  })
})

const findSaturnToSaturn = (
  candidates: ReturnType<typeof getWeeklyTransits>,
) =>
  candidates.find(
    (c) =>
      c.transitPlanet === 'saturn' &&
      c.natalTarget.kind === 'planet' &&
      c.natalTarget.key === 'saturn',
  )

describe('[getWeeklyTransits] slow-body stationing', () => {
  it('Given transit Saturn stationing retrograde inside the window (mid-July 2025), should flag the Saturn candidate transitStationing=true', () => {
    const start = new Date(Date.UTC(2025, 6, 10, 12, 0))
    const end = new Date(Date.UTC(2025, 6, 17, 12, 0))
    const chart = buildChart({ saturn: 1.9 })

    const candidates = getWeeklyTransits({
      natalChart: chart,
      start,
      end,
    })

    const saturnHit = findSaturnToSaturn(candidates)
    expect(saturnHit).toBeDefined()
    expect(saturnHit?.transitStationing).toBe(true)
  })

  it('Given transit Saturn in orb but NOT stationing in the window (late Aug 2025), should flag the Saturn candidate transitStationing=false', () => {
    const start = new Date(Date.UTC(2025, 7, 25, 12, 0))
    const end = new Date(Date.UTC(2025, 8, 1, 12, 0))
    const chart = buildChart({ saturn: 1.9 })

    const candidates = getWeeklyTransits({
      natalChart: chart,
      start,
      end,
    })

    const saturnHit = findSaturnToSaturn(candidates)
    expect(saturnHit).toBeDefined()
    expect(saturnHit?.transitStationing).toBe(false)
  })

  it('Should leave transitStationing unset on fast-body candidates', () => {
    const start = new Date(Date.UTC(2025, 6, 10, 12, 0))
    const end = new Date(Date.UTC(2025, 6, 17, 12, 0))
    const chart = buildChart({ saturn: 1.9 })

    const candidates = getWeeklyTransits({
      natalChart: chart,
      start,
      end,
    })

    const fastBodies: readonly PlanetKey[] = [
      'sun',
      'mercury',
      'venus',
      'mars',
    ]
    const fastCandidates = candidates.filter((c) =>
      fastBodies.includes(c.transitPlanet),
    )
    expect(
      fastCandidates.every((c) => c.transitStationing === undefined),
    ).toBe(true)
  })
})
