import { describe, expect, it } from 'vitest'
import { DEFAULT_NATAL_ASPECT_ORBS, getNatalAspects } from './get-natal-aspects'
import type { NatalChart, NatalPosition, PlanetKey } from './types'

const position = (longitude: number): NatalPosition => ({
  sign: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'][Math.floor(longitude / 30)]!,
  degreeInSign: longitude % 30,
  house: 1,
  uncertain: false,
})

const chart = (longitudes: Partial<Record<PlanetKey, number>> = {}): NatalChart => {
  const defaults: Record<PlanetKey, number> = {
    sun: 0, moon: 175, mercury: 20, venus: 81.8, mars: 92,
    jupiter: 129, saturn: 220, uranus: 260, neptune: 260, pluto: 305,
  }
  const positions = Object.fromEntries(
    (Object.keys(defaults) as PlanetKey[]).map((key) => [key, position(longitudes[key] ?? defaults[key])]),
  ) as Record<PlanetKey, NatalPosition>
  return {
    positions,
    angles: {
      asc: { sign: 'Aries', degreeInSign: 0 },
      mc: { sign: 'Cancer', degreeInSign: 0 },
      dsc: { sign: 'Libra', degreeInSign: 0 },
      ic: { sign: 'Capricorn', degreeInSign: 0 },
    },
    moonPhase: { phase: 'full', illumination: 1, age: 14, waxing: false },
    housesReliable: true, tier: 'full', cuspUncertainBodies: [], chartIntegrity: 'ok',
  }
}

const pair = (aspects: ReturnType<typeof getNatalAspects>, a: PlanetKey, b: PlanetKey) =>
  aspects.find((aspect) => aspect.a === a && aspect.b === b)

describe('[getNatalAspects]', () => {
  it('uses per-aspect orbs plus one degree for luminaries', () => {
    const aspects = getNatalAspects(chart())
    expect(pair(aspects, 'sun', 'moon')).toMatchObject({ aspectType: 'opposition', orb: 5, orbLimit: 7 })
    expect(pair(aspects, 'mercury', 'venus')).toMatchObject({ aspectType: 'sextile', orb: expect.closeTo(1.8, 4), orbLimit: 3 })
    expect(pair(aspects, 'sun', 'mars')).toMatchObject({ aspectType: 'square', orb: 2, orbLimit: 6 })
    expect(pair(getNatalAspects(chart({ mercury: 20, venus: 83.1 })), 'mercury', 'venus')).toBeUndefined()
    expect(pair(getNatalAspects(chart({ sun: 0, mars: 187 })), 'sun', 'mars')).toMatchObject({ aspectType: 'opposition', orb: 7, orbLimit: 7 })
    expect(pair(getNatalAspects(chart({ mercury: 0, mars: 187 })), 'mercury', 'mars')).toBeUndefined()
  })

  it('handles the Aries/Pisces wrap, excludes generational pairs, and reports tightness', () => {
    const aspects = getNatalAspects(chart({ sun: 2, moon: 359 }))
    expect(pair(aspects, 'sun', 'moon')).toMatchObject({ aspectType: 'conjunction', separation: 3, orb: 3 })
    expect(aspects.some((a) => ['uranus', 'neptune', 'pluto'].includes(a.a) && ['uranus', 'neptune', 'pluto'].includes(a.b))).toBe(false)
    const exact = getNatalAspects(chart({ sun: 0, moon: 180 }))
    expect(pair(exact, 'sun', 'moon')?.tightness).toBe(1)
  })

  it('ranks a luminary pair above a slightly tighter personal pair for the story', () => {
    const aspects = getNatalAspects(chart())
    const sunMars = pair(aspects, 'sun', 'mars')!
    const mercuryVenus = pair(aspects, 'mercury', 'venus')!
    expect(sunMars.orb).toBeGreaterThan(mercuryVenus.orb)
    expect(sunMars.storyPriority).toBeLessThan(mercuryVenus.storyPriority)
    expect(aspects.indexOf(sunMars)).toBeLessThan(aspects.indexOf(mercuryVenus))
  })

  it('accepts a tighter orb profile and refuses partial charts', () => {
    const profile = { ...DEFAULT_NATAL_ASPECT_ORBS, sextile: 1, luminaryBonus: 0 }
    expect(pair(getNatalAspects(chart(), profile), 'mercury', 'venus')).toBeUndefined()
    expect(getNatalAspects({ ...chart(), chartIntegrity: 'partial' })).toEqual([])
  })
})
