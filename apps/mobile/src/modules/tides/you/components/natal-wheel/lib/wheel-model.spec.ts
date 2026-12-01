import { describe, expect, it } from 'vitest'
import type { NatalChart, NatalPosition } from '@tides/astro'
import { absoluteLongitude, readNatalWheel, wheelOrientation } from './wheel-model'

const at = (sign: string, degreeInSign: number): NatalPosition => ({
  sign,
  degreeInSign,
  house: null,
  uncertain: false,
})

const chartWith = (overrides: Partial<NatalChart>): NatalChart =>
  ({
    positions: {
      sun: at('Cancer', 24.2),
      moon: at('Sagittarius', 0.5),
      mercury: at('Cancer', 22.4),
      venus: at('Leo', 21.3),
      mars: at('Leo', 18.9),
      jupiter: at('Gemini', 27),
      saturn: at('Capricorn', 9.6),
      uranus: at('Capricorn', 2.5),
      neptune: at('Capricorn', 10.6),
      pluto: at('Scorpio', 12.4),
    },
    angles: {
      asc: { sign: 'Sagittarius', degreeInSign: 15.75 },
      mc: { sign: 'Virgo', degreeInSign: 19.3 },
      dsc: { sign: 'Gemini', degreeInSign: 15.75 },
      ic: { sign: 'Pisces', degreeInSign: 19.3 },
    },
    moonPhase: null,
    houseCusps: [
      255.75, 288.4, 320.9, 349.3, 15.6, 44.2, 75.75, 108.4, 140.9, 169.3, 195.6,
      224.2,
    ],
    housesReliable: true,
    tier: 'full',
    cuspUncertainBodies: [],
    chartIntegrity: 'ok',
    ...overrides,
  }) as NatalChart

describe('[absoluteLongitude]', () => {
  it('Given a sign and its degree, should place it on the ecliptic where the zodiac puts it', () => {
    expect(absoluteLongitude('Aries', 0)).toBe(0)
    expect(absoluteLongitude('Cancer', 24.2)).toBeCloseTo(114.2, 6)
    expect(absoluteLongitude('Pisces', 29.9)).toBeCloseTo(359.9, 6)
  })

  it('Given a sign the zodiac does not hold, should refuse rather than guess a longitude', () => {
    expect(absoluteLongitude('Ophiuchus', 4)).toBeNull()
  })
})

describe('[readNatalWheel]', () => {
  it('Given a full chart, should carry all ten bodies and both angles', () => {
    const model = readNatalWheel(chartWith({}))

    expect(model.bodies.map((body) => body.key)).toEqual([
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
    ])
    expect(model.ascendant).toBeCloseTo(255.75, 6)
    expect(model.midheaven).toBeCloseTo(169.3, 6)
  })

  it('Given twelve finite cusps, should carry them as the wheel reads them', () => {
    const model = readNatalWheel(chartWith({}))

    expect(model.houseCusps).toHaveLength(12)
    expect(model.houseCusps?.[0]).toBeCloseTo(255.75, 6)
  })

  it('Given a chart with no cusps at all, should hold null rather than an equal-house substitute', () => {
    const { houseCusps: _absent, ...cuspless } = chartWith({})

    expect(readNatalWheel(cuspless as NatalChart).houseCusps).toBeNull()
  })

  it('Given fewer than twelve cusps, should refuse the partial set outright', () => {
    expect(readNatalWheel(chartWith({ houseCusps: [0, 30, 60] })).houseCusps).toBeNull()
  })

  it('Given a cusp that is not a finite number, should refuse the whole set', () => {
    const cusps = Array.from({ length: 12 }, (_, index) => index * 30)
    cusps[7] = Number.NaN

    expect(readNatalWheel(chartWith({ houseCusps: cusps })).houseCusps).toBeNull()
  })

  it('Given houses the chart cannot vouch for, should carry no cusps even when the array is present', () => {
    expect(readNatalWheel(chartWith({ housesReliable: false })).houseCusps).toBeNull()
  })

  it('Given a birth time the reader never gave, should draw no axis rather than a fabricated one', () => {
    const model = readNatalWheel(chartWith({ housesReliable: false }))

    expect(model.ascendant).toBeNull()
    expect(model.midheaven).toBeNull()
    expect(model.bodies).toHaveLength(10)
  })

  it('Given no angles at all, should still place every body it can read', () => {
    const model = readNatalWheel(chartWith({ angles: null, housesReliable: false }))

    expect(model.ascendant).toBeNull()
    expect(model.bodies).toHaveLength(10)
  })

  it('Given a body whose sign does not read, should leave it off the wheel rather than draw it at Aries', () => {
    const chart = chartWith({})
    const model = readNatalWheel({
      ...chart,
      positions: { ...chart.positions, pluto: at('Nowhere', 3) },
    })

    expect(model.bodies.map((body) => body.key)).not.toContain('pluto')
    expect(model.bodies).toHaveLength(9)
  })
})

describe('[wheelOrientation]', () => {
  it('Given an ascendant, should seat it at screen-left', () => {
    expect(wheelOrientation(readNatalWheel(chartWith({})))).toBeCloseTo(255.75, 6)
  })

  it('Given no ascendant, should fall back to the head of the zodiac rather than to nothing', () => {
    expect(
      wheelOrientation(readNatalWheel(chartWith({ housesReliable: false }))),
    ).toBe(0)
  })
})
