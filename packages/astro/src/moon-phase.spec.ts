import { describe, expect, it } from 'vitest'
import {
  CARDINAL_PHASE_HALF_WIDTH_DEG,
  isWaxing,
  moonPhaseFromLongitudes,
  phaseFromAngle,
} from './moon-phase'

describe('[phaseFromAngle]', () => {
  it('Given a near-zero separation, should return new', () => {
    expect(phaseFromAngle(0)).toBe('new')
    expect(phaseFromAngle(359)).toBe('new')
  })

  it('Given ~180deg separation, should return full', () => {
    expect(phaseFromAngle(180)).toBe('full')
  })

  it('Given ~90deg separation, should return first quarter', () => {
    expect(phaseFromAngle(90)).toBe('firstQuarter')
  })

  it('Given the widened cardinal band, should export a half-width of 12deg', () => {
    expect(CARDINAL_PHASE_HALF_WIDTH_DEG).toBe(12)
  })

  describe.each([
    [12, 'waxingCrescent', 'new'],
    [78, 'firstQuarter', 'waxingCrescent'],
    [102, 'waxingGibbous', 'firstQuarter'],
    [168, 'full', 'waxingGibbous'],
    [192, 'waningGibbous', 'full'],
    [258, 'thirdQuarter', 'waningGibbous'],
    [282, 'waningCrescent', 'thirdQuarter'],
    [348, 'new', 'waningCrescent'],
  ] as const)('boundary at %sdeg', (boundary, atOrAbove, justBelow) => {
    it(`Given exactly ${boundary}deg, should return ${atOrAbove}`, () => {
      expect(phaseFromAngle(boundary)).toBe(atOrAbove)
    })

    it(`Given just below ${boundary}deg, should return ${justBelow}`, () => {
      expect(phaseFromAngle(boundary - 0.001)).toBe(justBelow)
    })
  })

  it('Given a custom cardinal half-width, should widen every cardinal band symmetrically', () => {
    expect(phaseFromAngle(19, 20)).toBe('new')
    expect(phaseFromAngle(341, 20)).toBe('new')
    expect(phaseFromAngle(71, 20)).toBe('firstQuarter')
    expect(phaseFromAngle(109, 20)).toBe('firstQuarter')
  })
})

describe('[moonPhaseFromLongitudes]', () => {
  it('Given Sun and Moon at the same longitude, should be new and unilluminated', () => {
    const result = moonPhaseFromLongitudes(120, 120)
    expect(result.phase).toBe('new')
    expect(result.illumination).toBeLessThan(0.01)
    expect(result.age).toBeCloseTo(0, 1)
  })

  it('Given the Moon opposite the Sun, should be full and fully illuminated', () => {
    const result = moonPhaseFromLongitudes(0, 180)
    expect(result.phase).toBe('full')
    expect(result.illumination).toBeCloseTo(1, 2)
  })

  it('Given a wrap across 0deg, should normalise the separation to a small positive angle', () => {
    const result = moonPhaseFromLongitudes(350, 10)
    expect(result.phase).toBe('waxingCrescent')
    expect(result.age).toBeGreaterThan(0)
  })

  it('Given the Moon before opposition, should be waxing', () => {
    const result = moonPhaseFromLongitudes(0, 90)
    expect(result.phase).toBe('firstQuarter')
    expect(result.waxing).toBe(true)
  })

  it('Given the Moon after opposition, should be waning', () => {
    const result = moonPhaseFromLongitudes(0, 270)
    expect(result.phase).toBe('thirdQuarter')
    expect(result.waxing).toBe(false)
  })
})

describe('[isWaxing]', () => {
  it('Given an age before the half-synodic boundary, should be waxing', () => {
    expect(isWaxing(0)).toBe(true)
    expect(isWaxing(14)).toBe(true)
  })

  it('Given an age at or past the half-synodic boundary, should be waning', () => {
    expect(isWaxing(14.77)).toBe(false)
    expect(isWaxing(20)).toBe(false)
  })
})
