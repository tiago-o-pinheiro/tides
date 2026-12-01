import { describe, it, expect } from 'vitest'
import { getTransitsInHouses } from './get-transits-in-houses'
import type { NatalChart } from './types'

const buildFullChart = (): NatalChart => {
  return {
    positions: {
      sun: { sign: 'Aries', degreeInSign: 5, house: 1, uncertain: false },
      moon: { sign: 'Aries', degreeInSign: 5, house: 1, uncertain: false },
      mercury: { sign: 'Aries', degreeInSign: 5, house: 1, uncertain: false },
      venus: { sign: 'Aries', degreeInSign: 5, house: 1, uncertain: false },
      mars: { sign: 'Aries', degreeInSign: 5, house: 1, uncertain: false },
      jupiter: { sign: 'Aries', degreeInSign: 5, house: 1, uncertain: false },
      saturn: { sign: 'Aries', degreeInSign: 5, house: 1, uncertain: false },
      uranus: { sign: 'Aries', degreeInSign: 5, house: 1, uncertain: false },
      neptune: { sign: 'Aries', degreeInSign: 5, house: 1, uncertain: false },
      pluto: { sign: 'Aries', degreeInSign: 5, house: 1, uncertain: false },
    },
    angles: {
      asc: { sign: 'Aries', degreeInSign: 0 },
      mc: { sign: 'Capricorn', degreeInSign: 0 },
      dsc: { sign: 'Libra', degreeInSign: 0 },
      ic: { sign: 'Cancer', degreeInSign: 0 },
    },
    moonPhase: null,
    housesReliable: true,
    tier: 'full',
    cuspUncertainBodies: [],
    chartIntegrity: 'ok',
  }
}

const buildHalfChart = (): NatalChart => {
  return {
    ...buildFullChart(),
    angles: null,
    housesReliable: false,
    tier: 'half',
  }
}

const EQUAL_CUSPS = [
  0,
  30,
  60,
  90,
  120,
  150,
  180,
  210,
  240,
  270,
  300,
  330,
]

const TROMSO_CUSPS = [119.1, 288.7, 292.4, 121.1, 135.9, 196.2, 299.1, 108.7, 112.4, 301.1, 315.9, 16.2]

describe('[getTransitsInHouses] full tier', () => {
  it('Given non-monotonic persisted cusps, emits no false transit houses', () => {
    expect(getTransitsInHouses(buildFullChart(), { sun: 120 }, { natalHouseCusps: TROMSO_CUSPS })).toEqual([])
  })
  it('Given a full-tier chart with cusps, should emit a house placement for each transit body', () => {
    const result = getTransitsInHouses(
      buildFullChart(),
      {
        sun: 5,
        moon: 95,
        mercury: 185,
        venus: 275,
        mars: 359.9,
      },
      { natalHouseCusps: EQUAL_CUSPS },
    )
    expect(result).toEqual([
      { transitPlanet: 'sun', natalHouse: 1 },
      { transitPlanet: 'moon', natalHouse: 4 },
      { transitPlanet: 'mercury', natalHouse: 7 },
      { transitPlanet: 'venus', natalHouse: 10 },
      { transitPlanet: 'mars', natalHouse: 12 },
    ])
  })

  it('Given a longitude exactly on a cusp, should land in the house that starts there', () => {
    const result = getTransitsInHouses(
      buildFullChart(),
      { sun: 90 },
      { natalHouseCusps: EQUAL_CUSPS },
    )
    expect(result).toEqual([{ transitPlanet: 'sun', natalHouse: 4 }])
  })

  it('Given a wrapping last house (cusps 330° → 0°), should still place correctly', () => {
    const result = getTransitsInHouses(
      buildFullChart(),
      { sun: 355 },
      { natalHouseCusps: EQUAL_CUSPS },
    )
    expect(result).toEqual([{ transitPlanet: 'sun', natalHouse: 12 }])
  })

  it('Given no cusps in options, should return empty array', () => {
    const result = getTransitsInHouses(buildFullChart(), { sun: 5 })
    expect(result).toEqual([])
  })

  it('Given fewer than 12 cusps in options, should return empty array', () => {
    const result = getTransitsInHouses(
      buildFullChart(),
      { sun: 5 },
      { natalHouseCusps: [0, 30, 60] },
    )
    expect(result).toEqual([])
  })
})

describe('[getTransitsInHouses] half tier', () => {
  it('Given a half-tier chart, should return empty array even with cusps', () => {
    const result = getTransitsInHouses(
      buildHalfChart(),
      { sun: 5, moon: 95 },
      { natalHouseCusps: EQUAL_CUSPS },
    )
    expect(result).toEqual([])
  })
})

describe('[getTransitsInHouses] non-equal house systems', () => {
  it('Given Placidus-like uneven cusps, should place bodies according to those boundaries', () => {
    const placidus = [
      15, 50, 80, 110, 145, 180, 195, 230, 260, 290, 325, 0,
    ]
    const result = getTransitsInHouses(
      buildFullChart(),
      {
        sun: 100,
        moon: 14,
        mercury: 7,
        venus: 16,
        mars: 192,
      },
      { natalHouseCusps: placidus },
    )
    expect(result).toEqual([
      { transitPlanet: 'sun', natalHouse: 3 },
      { transitPlanet: 'moon', natalHouse: 12 },
      { transitPlanet: 'mercury', natalHouse: 12 },
      { transitPlanet: 'venus', natalHouse: 1 },
      { transitPlanet: 'mars', natalHouse: 6 },
    ])
  })
})
