import { describe, expect, it } from 'vitest'
import { createSeededRng } from './seeded-rng'
import { cliffsDelta, cliffsDeltaPairwise } from './cliffs-delta'

describe('[cliffsDelta]', () => {
  it('Given ties only, should return 0', () => {
    expect(cliffsDelta([2, 2, 2], [2, 2])).toBe(0)
  })

  it('Given complete separation, should return plus or minus one', () => {
    expect(cliffsDelta([3, 4, 4], [0, 1, 2])).toBe(1)
    expect(cliffsDelta([0, 1, 2], [3, 4, 4])).toBe(-1)
  })

  it('Given mixed data, should count ties as zero', () => {
    expect(cliffsDelta([1, 2], [1, 3])).toBeCloseTo((1 - 2) / 4, 12)
  })

  it('Given swapped arguments, should negate the result', () => {
    const a = [0.5, 1.5, 2.5, 2.5]
    const b = [1, 2, 3]
    expect(cliffsDelta(a, b)).toBeCloseTo(-cliffsDelta(b, a), 12)
  })

  it('Given random integer data, should match the pairwise path exactly', () => {
    const rng = createSeededRng('cliffs-integers')
    for (let trial = 0; trial < 200; trial += 1) {
      const a = Array.from({ length: 1 + rng.nextInt(12) }, () => rng.nextInt(6))
      const b = Array.from({ length: 1 + rng.nextInt(12) }, () => rng.nextInt(6))
      expect(cliffsDelta(a, b)).toBe(cliffsDeltaPairwise(a, b))
    }
  })

  it('Given non-integer data, should use the pairwise result', () => {
    expect(cliffsDelta([1.5, 2.5], [2, 3])).toBe(cliffsDeltaPairwise([1.5, 2.5], [2, 3]))
  })

  it('Given an empty side, should return 0', () => {
    expect(cliffsDelta([], [1])).toBe(0)
    expect(cliffsDelta([1], [])).toBe(0)
  })
})
