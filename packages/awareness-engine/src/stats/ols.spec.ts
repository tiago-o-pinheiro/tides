import { describe, expect, it } from 'vitest'
import { solveLinearSystem, olsFit, olsResiduals } from './ols'

describe('[solveLinearSystem]', () => {
  it('Given a well-posed system, should solve it', () => {
    const solution = solveLinearSystem([[2, 1], [1, 3]], [3, 5])
    expect(solution![0]).toBeCloseTo(0.8, 10)
    expect(solution![1]).toBeCloseTo(1.4, 10)
  })

  it('Given a singular system, should return null', () => {
    expect(solveLinearSystem([[1, 2], [2, 4]], [3, 6])).toBeNull()
  })
})

describe('[olsFit]', () => {
  it('Given an exact linear relation, should recover the coefficients', () => {
    const x = [1, 2, 3, 4, 5]
    const y = x.map((xi) => 3 + 2 * xi)
    const coefficients = olsFit(y, [x])
    expect(coefficients![0]).toBeCloseTo(3, 8)
    expect(coefficients![1]).toBeCloseTo(2, 8)
  })

  it('Given too few points for the predictor count, should return null', () => {
    expect(olsFit([1, 2], [[1, 2], [3, 4]])).toBeNull()
  })
})

describe('[olsResiduals]', () => {
  it('Given an exact fit, should return near-zero residuals', () => {
    const x = [1, 2, 3, 4, 5]
    const y = x.map((xi) => 1 - xi)
    const residuals = olsResiduals(y, [x])
    for (const r of residuals!) expect(Math.abs(r)).toBeLessThan(1e-9)
  })
})
