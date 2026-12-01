import { describe, expect, it } from 'vitest'
import { houseCuspSpokes } from './house-cusp-spokes'
import { type NatalWheelModel } from './wheel-model'

const BARCELONA_CUSPS: readonly number[] = [
  255.75, 288.4, 320.9, 349.3, 15.6, 44.2, 75.75, 108.4, 140.9, 169.3, 195.6,
  224.2,
]

const TROMSO_CUSPS: readonly number[] = [
  12.4, 40.1, 43.3, 111.1, 150, 175, 192.4, 220.1, 223.3, 291.1, 340, 5,
]

const modelWith = (
  overrides: Partial<NatalWheelModel> = {},
): NatalWheelModel => ({
  ascendant: 255.75,
  midheaven: 169.3,
  houseCusps: BARCELONA_CUSPS,
  bodies: [],
  ...overrides,
})

describe('[houseCuspSpokes]', () => {
  it('Given twelve cusps, should offer the eight intermediate ones and leave the angles to the chords', () => {
    const spokes = houseCuspSpokes(modelWith())

    expect(spokes.map((spoke) => spoke.house)).toEqual([2, 3, 5, 6, 8, 9, 11, 12])
    expect(spokes.map((spoke) => spoke.longitude)).toEqual([
      288.4, 320.9, 15.6, 44.2, 108.4, 140.9, 195.6, 224.2,
    ])
  })

  it('Given no cusps the chart could be trusted for, should offer nothing rather than an equal-house guess', () => {
    expect(houseCuspSpokes(modelWith({ houseCusps: null }))).toEqual([])
  })

  it('Given a house system that seats an intermediate cusp on an angle, should refuse the double strike', () => {
    const cusps = [...BARCELONA_CUSPS]
    cusps[1] = 256.3

    const spokes = houseCuspSpokes(modelWith({ houseCusps: cusps }))

    expect(spokes.map((spoke) => spoke.house)).toEqual([3, 5, 6, 8, 9, 11, 12])
  })

  it('Given a cusp on the far end of an angle’s chord, should refuse that strike too', () => {
    const cusps = [...BARCELONA_CUSPS]
    cusps[4] = 349.8

    expect(
      houseCuspSpokes(modelWith({ houseCusps: cusps })).map((spoke) => spoke.house),
    ).toEqual([2, 3, 6, 8, 9, 11, 12])
  })

  it('Given a Nordic chart whose houses crowd, should keep both of a pair under five degrees apart', () => {
    const spokes = houseCuspSpokes(
      modelWith({ ascendant: 12.4, midheaven: 291.1, houseCusps: TROMSO_CUSPS }),
    )

    expect(spokes).toHaveLength(8)
    expect(spokes.map((spoke) => spoke.longitude)).toContain(40.1)
    expect(spokes.map((spoke) => spoke.longitude)).toContain(43.3)
  })

  it('Given no angles to compare against, should still draw the intermediate cusps it holds', () => {
    const spokes = houseCuspSpokes(
      modelWith({ ascendant: null, midheaven: null }),
    )

    expect(spokes.map((spoke) => spoke.house)).toEqual([2, 3, 5, 6, 8, 9, 11, 12])
  })
})
