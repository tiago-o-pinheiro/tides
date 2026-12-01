import { describe, expect, it } from 'vitest'
import { FLOORS, clearsFloor, effectFloor } from './floors'

describe('[effectFloor]', () => {
  it('Given non-lunar tests, should use the general floors', () => {
    expect(effectFloor('spearman', false)).toBe(FLOORS.rho)
    expect(effectFloor('oneway', false)).toBe(FLOORS.epsilonSq)
    expect(effectFloor('circular', false)).toBe(FLOORS.r2)
  })

  it('Given lunar tests, should raise the floors', () => {
    expect(effectFloor('spearman', true)).toBe(FLOORS.lunarRho)
    expect(effectFloor('oneway', true)).toBe(FLOORS.lunarEpsilonSq)
    expect(effectFloor('circular', true)).toBe(FLOORS.lunarR2)
  })
})

describe('[FLOORS]', () => {
  it('Given the 4b loosening, should hold every lunar floor at its pre-4b literal', () => {
    expect(FLOORS.lunarRho).toBe(0.4)
    expect(FLOORS.lunarEpsilonSq).toBe(0.16)
    expect(FLOORS.lunarR2).toBe(0.16)
  })

  it('Given a future loosening of the general floor, should keep the lunar bar at or above it', () => {
    expect(FLOORS.lunarRho).toBeGreaterThanOrEqual(FLOORS.rho)
  })
})

describe('[clearsFloor]', () => {
  it('Given a Spearman effect, should compare its absolute value', () => {
    expect(clearsFloor('spearman', false, -0.45)).toBe(true)
    expect(clearsFloor('spearman', false, 0.39)).toBe(false)
    expect(clearsFloor('spearman', true, 0.39)).toBe(false)
  })

  it('Given variance-explained effects, should compare the signed value so negative strict epsilonSq fails', () => {
    expect(clearsFloor('oneway', false, 0.1)).toBe(true)
    expect(clearsFloor('oneway', false, -0.02)).toBe(false)
    expect(clearsFloor('circular', false, 0.12)).toBe(true)
    expect(clearsFloor('circular', true, 0.12)).toBe(false)
    expect(clearsFloor('circular', true, 0.17)).toBe(true)
  })
})
