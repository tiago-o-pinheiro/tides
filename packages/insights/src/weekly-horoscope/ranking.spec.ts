import { describe, expect, it } from 'vitest'
import type { AspectType, PlanetKey } from '@tides/astro'
import type { HoroscopeNatalTarget } from './types'
import {
  applyCaps,
  band,
  makeComparator,
  passesGate,
  targetClass,
  type CandidateWithStationing,
} from './ranking'

const WEEK_START_MS = new Date('2026-07-05T00:00:00Z').getTime()

const candidate = (args: {
  transitPlanet: PlanetKey
  target: HoroscopeNatalTarget
  aspectType?: AspectType
  peaksThisWeek?: boolean
  tightness?: number
  exactAt?: string | null
  phase?: 'applying' | 'separating'
  transitStationing?: boolean
}): CandidateWithStationing => {
  const peaks = args.peaksThisWeek ?? true
  const base: CandidateWithStationing = {
    transitPlanet: args.transitPlanet,
    natalTarget: args.target,
    aspectType: args.aspectType ?? 'conjunction',
    peaksThisWeek: peaks,
    tightness: args.tightness ?? 0.5,
    exactAt:
      args.exactAt !== undefined
        ? args.exactAt
        : peaks
          ? '2026-07-08T00:00:00Z'
          : null,
    phase: args.phase ?? 'applying',
  }
  if (args.transitStationing !== undefined) {
    base.transitStationing = args.transitStationing
  }
  return base
}

const planet = (key: PlanetKey): HoroscopeNatalTarget => ({ kind: 'planet', key })
const angle = (
  key: 'asc' | 'mc' | 'dsc' | 'ic',
): HoroscopeNatalTarget => ({ kind: 'angle', key })

describe('[weekly-horoscope ranking] targetClass', () => {
  it('Given an angle, luminary, personal, and secondary target, should classify each correctly', () => {
    expect(targetClass(angle('asc'))).toBe('angle')
    expect(targetClass(planet('sun'))).toBe('luminary')
    expect(targetClass(planet('moon'))).toBe('luminary')
    expect(targetClass(planet('venus'))).toBe('personal')
    expect(targetClass(planet('saturn'))).toBe('secondary')
    expect(targetClass(planet('pluto'))).toBe('secondary')
  })
})

describe('[weekly-horoscope ranking] passesGate', () => {
  it('Given the transiting Moon, should never pass the gate', () => {
    expect(passesGate(candidate({ transitPlanet: 'moon', target: planet('sun') }))).toBe(false)
  })

  it('Given a fast aspect that perfected pre-window at 1.6°, should drop; at 0.7° should keep', () => {
    const wide = candidate({
      transitPlanet: 'venus',
      target: planet('mercury'),
      peaksThisWeek: false,
      tightness: 1.6,
    })
    const tight = candidate({
      transitPlanet: 'venus',
      target: planet('mercury'),
      peaksThisWeek: false,
      tightness: 0.7,
    })
    expect(passesGate(wide)).toBe(false)
    expect(passesGate(tight)).toBe(true)
  })

  it('Given a fast aspect that perfects in-window, should keep regardless of tightness', () => {
    const peaking = candidate({
      transitPlanet: 'mars',
      target: planet('sun'),
      peaksThisWeek: true,
      tightness: 2.8,
    })
    expect(passesGate(peaking)).toBe(true)
  })

  it('Given a slow aspect 2.4° applying that will not perfect in-window, should drop; at 0.9° should keep', () => {
    const wide = candidate({
      transitPlanet: 'saturn',
      target: planet('sun'),
      peaksThisWeek: false,
      tightness: 2.4,
    })
    const tight = candidate({
      transitPlanet: 'saturn',
      target: planet('sun'),
      peaksThisWeek: false,
      tightness: 0.9,
    })
    expect(passesGate(wide)).toBe(false)
    expect(passesGate(tight)).toBe(true)
  })

  it('Given a wide slow aspect that is stationing, should keep via the stationing clause', () => {
    const stationing = candidate({
      transitPlanet: 'pluto',
      target: planet('moon'),
      peaksThisWeek: false,
      tightness: 2.9,
      transitStationing: true,
    })
    expect(passesGate(stationing)).toBe(true)
  })
})

describe('[weekly-horoscope ranking] band', () => {
  it('Given each Q1 rank, should assign the documented band', () => {
    expect(band(candidate({ transitPlanet: 'saturn', target: planet('sun'), peaksThisWeek: false, tightness: 0.6 }))).toBe(5)
    expect(band(candidate({ transitPlanet: 'venus', target: planet('sun'), peaksThisWeek: true }))).toBe(4)
    expect(band(candidate({ transitPlanet: 'venus', target: angle('mc'), peaksThisWeek: true }))).toBe(4)
    expect(band(candidate({ transitPlanet: 'venus', target: planet('mercury'), peaksThisWeek: true }))).toBe(3)
    expect(band(candidate({ transitPlanet: 'mars', target: planet('venus'), peaksThisWeek: false, tightness: 0.8 }))).toBe(3)
    expect(band(candidate({ transitPlanet: 'saturn', target: planet('jupiter'), peaksThisWeek: false, tightness: 0.5 }))).toBe(2)
    expect(band(candidate({ transitPlanet: 'mercury', target: planet('saturn'), peaksThisWeek: true }))).toBe(1)
  })
})

describe('[weekly-horoscope ranking] caps and never-pad', () => {
  it('Given two qualifying candidates, should return exactly two (never pad to 3)', () => {
    const sorted = [
      candidate({ transitPlanet: 'venus', target: planet('mercury') }),
      candidate({ transitPlanet: 'mars', target: planet('venus') }),
    ].sort(makeComparator(WEEK_START_MS))
    expect(applyCaps(sorted)).toHaveLength(2)
  })

  it('Given zero candidates, should return an empty selection', () => {
    expect(applyCaps([])).toHaveLength(0)
  })

  it('Given a 4th slot that is only Band 3, should stop at 3 (slots 4-5 admit Band >= 4 only)', () => {
    const sorted = [
      candidate({ transitPlanet: 'venus', target: planet('sun'), peaksThisWeek: true, tightness: 0.1 }),
      candidate({ transitPlanet: 'mars', target: planet('moon'), peaksThisWeek: true, tightness: 0.2 }),
      candidate({ transitPlanet: 'mercury', target: planet('sun'), peaksThisWeek: true, tightness: 0.3 }),
      candidate({ transitPlanet: 'mars', target: planet('mercury'), peaksThisWeek: true, tightness: 0.4 }),
    ].sort(makeComparator(WEEK_START_MS))
    const selected = applyCaps(sorted)
    expect(selected).toHaveLength(3)
    expect(selected.every((c) => band(c) >= 4)).toBe(true)
  })

  it('Given more than 5 with Band >= 4 material in slots 4-5, should cap at 5 and drop the lowest', () => {
    const sorted = [
      candidate({ transitPlanet: 'saturn', target: planet('sun'), peaksThisWeek: false, tightness: 0.1 }),
      candidate({ transitPlanet: 'jupiter', target: planet('moon'), peaksThisWeek: false, tightness: 0.2 }),
      candidate({ transitPlanet: 'pluto', target: planet('venus'), peaksThisWeek: false, tightness: 0.3 }),
      candidate({ transitPlanet: 'venus', target: planet('sun'), peaksThisWeek: true, tightness: 0.4 }),
      candidate({ transitPlanet: 'mars', target: angle('asc'), peaksThisWeek: true, tightness: 0.5 }),
      candidate({ transitPlanet: 'mercury', target: planet('venus'), peaksThisWeek: true, tightness: 0.6 }),
    ].sort(makeComparator(WEEK_START_MS))
    const selected = applyCaps(sorted)
    expect(selected).toHaveLength(5)
    expect(
      selected.some((c) => c.transitPlanet === 'mercury' && c.natalTarget.kind === 'planet' && c.natalTarget.key === 'venus'),
    ).toBe(false)
  })
})

describe('[weekly-horoscope ranking] worked example (spec §9, transit portion)', () => {
  it('Given the §9 week, should select Saturn + two tightest Band-3 and drop the third Band-3', () => {
    const saturnTrineSun = candidate({
      transitPlanet: 'saturn',
      target: planet('sun'),
      aspectType: 'trine',
      peaksThisWeek: false,
      tightness: 0.6,
    })
    const venusSquareMercury = candidate({
      transitPlanet: 'venus',
      target: planet('mercury'),
      aspectType: 'square',
      peaksThisWeek: true,
      tightness: 0.2,
    })
    const marsSextileVenus = candidate({
      transitPlanet: 'mars',
      target: planet('venus'),
      aspectType: 'sextile',
      peaksThisWeek: true,
      tightness: 0.3,
    })
    const mercuryConjunctMercury = candidate({
      transitPlanet: 'mercury',
      target: planet('mercury'),
      aspectType: 'conjunction',
      peaksThisWeek: true,
      tightness: 0.9,
    })

    const gated = [
      mercuryConjunctMercury,
      marsSextileVenus,
      venusSquareMercury,
      saturnTrineSun,
    ].filter(passesGate)
    gated.sort(makeComparator(WEEK_START_MS))
    const selected = applyCaps(gated)

    expect(selected.map((c) => c.transitPlanet)).toEqual(['saturn', 'venus', 'mars'])
    expect(
      selected.some((c) => c.transitPlanet === 'mercury'),
    ).toBe(false)
  })
})

describe('[weekly-horoscope ranking] determinism', () => {
  it('Given candidates identical but for body, should order by stableKey and be reproducible', () => {
    const a = candidate({ transitPlanet: 'venus', target: planet('sun'), peaksThisWeek: true, tightness: 0.5 })
    const b = candidate({ transitPlanet: 'mars', target: planet('sun'), peaksThisWeek: true, tightness: 0.5 })
    const first = [a, b].sort(makeComparator(WEEK_START_MS)).map((c) => c.transitPlanet)
    const second = [b, a].sort(makeComparator(WEEK_START_MS)).map((c) => c.transitPlanet)
    expect(first).toEqual(second)
    expect(first).toEqual(['mars', 'venus'])
  })

  it('Given a fully-tied set, should break ties by ordinal stableKey (locale-independent, Hermes/Node byte-identical)', () => {
    const tied = [
      candidate({ transitPlanet: 'venus', target: planet('sun'), aspectType: 'trine', peaksThisWeek: true, tightness: 0.5 }),
      candidate({ transitPlanet: 'venus', target: planet('sun'), aspectType: 'sextile', peaksThisWeek: true, tightness: 0.5 }),
      candidate({ transitPlanet: 'mars', target: planet('sun'), aspectType: 'trine', peaksThisWeek: true, tightness: 0.5 }),
    ]
    const stableKeyOf = (c: CandidateWithStationing): string => {
      const token =
        c.natalTarget.kind === 'planet'
          ? `planet:${c.natalTarget.key}`
          : `angle:${c.natalTarget.key}`
      return `${c.transitPlanet}|${token}|${c.aspectType}`
    }
    const ordinal = [...tied].sort((a, b) => {
      const ka = stableKeyOf(a)
      const kb = stableKeyOf(b)
      if (ka < kb) return -1
      if (ka > kb) return 1
      return 0
    })
    const sorted = [...tied].sort(makeComparator(WEEK_START_MS))
    expect(sorted.map(stableKeyOf)).toEqual(ordinal.map(stableKeyOf))
    expect(sorted.map(stableKeyOf)).toEqual([
      'mars|planet:sun|trine',
      'venus|planet:sun|sextile',
      'venus|planet:sun|trine',
    ])
  })
})
