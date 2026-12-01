import { isFullNatalChart, type AspectType, type NatalChart, type PlanetKey } from './types'

const PLANETS: readonly PlanetKey[] = [
  'sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto',
]
const OUTER: ReadonlySet<PlanetKey> = new Set(['uranus', 'neptune', 'pluto'])
const SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
] as const
const ASPECTS: readonly { type: AspectType; angle: number }[] = [
  { type: 'conjunction', angle: 0 },
  { type: 'sextile', angle: 60 },
  { type: 'square', angle: 90 },
  { type: 'trine', angle: 120 },
  { type: 'opposition', angle: 180 },
]

export const NATAL_PLANET_WEIGHT: Readonly<Record<PlanetKey, number>> = {
  sun: 3, moon: 3, mercury: 2, venus: 2, mars: 2,
  jupiter: 1, saturn: 1, uranus: 1, neptune: 1, pluto: 1,
}

export type NatalAspectOrbs = Record<AspectType, number> & { luminaryBonus: number }

export const DEFAULT_NATAL_ASPECT_ORBS: Readonly<NatalAspectOrbs> = {
  conjunction: 6,
  opposition: 6,
  square: 5,
  trine: 5,
  sextile: 3,
  luminaryBonus: 1,
}

export type NatalAspect = {
  a: PlanetKey
  b: PlanetKey
  aspectType: AspectType
  separation: number
  orb: number
  orbLimit: number
  /** 1 at exactitude, 0 at the allowed edge; intended for line ink. */
  tightness: number
  /** Smaller is more prominent in the natal story. */
  storyPriority: number
}

const longitudeOf = (sign: string, degreeInSign: number): number =>
  SIGNS.indexOf(sign as (typeof SIGNS)[number]) * 30 + degreeInSign

const separationOf = (a: number, b: number): number => {
  const arc = Math.abs(a - b) % 360
  return Math.min(arc, 360 - arc)
}

export const getNatalAspects = (
  chart: NatalChart,
  orbs: NatalAspectOrbs = DEFAULT_NATAL_ASPECT_ORBS,
): NatalAspect[] => {
  if (!isFullNatalChart(chart)) return []

  const found: NatalAspect[] = []
  for (let i = 0; i < PLANETS.length; i++) {
    const a = PLANETS[i]!
    const positionA = chart.positions[a]
    const longitudeA = longitudeOf(positionA.sign, positionA.degreeInSign)
    for (let j = i + 1; j < PLANETS.length; j++) {
      const b = PLANETS[j]!
      if (OUTER.has(a) && OUTER.has(b)) continue
      const positionB = chart.positions[b]
      const separation = separationOf(longitudeA, longitudeOf(positionB.sign, positionB.degreeInSign))
      const luminaryBonus = a === 'sun' || a === 'moon' || b === 'sun' || b === 'moon'
        ? orbs.luminaryBonus : 0

      for (const aspect of ASPECTS) {
        const orbLimit = orbs[aspect.type] + luminaryBonus
        if (!Number.isFinite(orbLimit) || orbLimit <= 0) continue
        const orb = Math.abs(separation - aspect.angle)
        if (orb > orbLimit) continue
        found.push({
          a, b, aspectType: aspect.type, separation, orb, orbLimit,
          tightness: 1 - orb / orbLimit,
          storyPriority: orb / (NATAL_PLANET_WEIGHT[a] + NATAL_PLANET_WEIGHT[b]),
        })
      }
    }
  }

  return found.sort((a, b) => a.storyPriority - b.storyPriority || a.orb - b.orb)
}
