import { describe, expect, it } from 'vitest'
import { spearman } from './spearman'

describe('[spearman]', () => {
  it('Given a perfectly monotone increasing relation, should return 1', () => {
    const rho = spearman([1, 2, 3, 4, 5], [10, 20, 30, 40, 50])
    expect(rho).toBeCloseTo(1, 10)
  })

  it('Given a perfectly monotone increasing (non-linear) relation, should still return 1', () => {
    const rho = spearman([1, 2, 3, 4, 5], [1, 4, 9, 16, 25])
    expect(rho).toBeCloseTo(1, 10)
  })

  it('Given a reversed relation, should return -1', () => {
    const rho = spearman([1, 2, 3, 4, 5], [50, 40, 30, 20, 10])
    expect(rho).toBeCloseTo(-1, 10)
  })

  it('Given ties, should use average ranks', () => {
    const rho = spearman([1, 2, 2, 3], [1, 2, 3, 4])
    expect(rho).toBeCloseTo(0.9486832980505138, 10)
  })

  it('Given fewer than 3 pairs, should return null', () => {
    expect(spearman([1, 2], [3, 4])).toBeNull()
  })

  it('Given mismatched lengths, should return null', () => {
    expect(spearman([1, 2, 3], [1, 2])).toBeNull()
  })

  it('Given a constant series, should return null', () => {
    expect(spearman([1, 1, 1, 1], [1, 2, 3, 4])).toBeNull()
  })
})
