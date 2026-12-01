import { describe, expect, it } from 'vitest'
import { movingBlockBootstrap } from './moving-block-bootstrap'
import { spearman } from './spearman'
import { createSeededRng, type SeededRng } from './seeded-rng'

const gaussian = (rng: SeededRng): number => {
  let u = 0
  while (u === 0) u = rng.next()
  const v = rng.next()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

const ar1 = (rng: SeededRng, n: number, phi: number): number[] => {
  const series = new Array<number>(n)
  let prev = gaussian(rng)
  for (let i = 0; i < n; i++) {
    prev = phi * prev + gaussian(rng)
    series[i] = prev
  }
  return series
}

const NULL_SEEDS = ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta', 'eta', 'theta', 'iota', 'kappa', 'lambda', 'mu']

describe('[movingBlockBootstrap]', () => {
  it('Given AR(1) independent null pairs, should yield p > 0.05 for the vast majority of seeds', () => {
    let nonSignificant = 0
    for (const seed of NULL_SEEDS) {
      const x = ar1(createSeededRng(`${seed}:x`), 120, 0.7)
      const y = ar1(createSeededRng(`${seed}:y`), 120, 0.7)
      const result = movingBlockBootstrap(x, y, spearman, createSeededRng(`${seed}:boot`), 500)
      if (result!.pValue > 0.05) nonSignificant++
    }
    expect(nonSignificant).toBeGreaterThanOrEqual(NULL_SEEDS.length - 1)
  })

  it('Given specific AR(1) null seeds, should not flag a false pattern', () => {
    for (const seed of ['alpha', 'gamma', 'rho']) {
      const x = ar1(createSeededRng(`${seed}:x`), 120, 0.7)
      const y = ar1(createSeededRng(`${seed}:y`), 120, 0.7)
      const result = movingBlockBootstrap(x, y, spearman, createSeededRng(`${seed}:boot`), 500)
      expect(result!.pValue).toBeGreaterThan(0.05)
    }
  })

  it('Given AR(1) independent null pairs at phi=0.9 (daily temperature/pressure territory), should yield p > 0.05 for the vast majority of seeds', () => {
    let nonSignificant = 0
    for (const seed of NULL_SEEDS) {
      const x = ar1(createSeededRng(`${seed}:x90`), 120, 0.9)
      const y = ar1(createSeededRng(`${seed}:y90`), 120, 0.9)
      const result = movingBlockBootstrap(x, y, spearman, createSeededRng(`${seed}:boot90`), 500)
      if (result!.pValue > 0.05) nonSignificant++
    }
    expect(nonSignificant).toBeGreaterThanOrEqual(NULL_SEEDS.length - 2)
  })

  it('Given many independent trials of the phi=0.9 AR(1)-null case, the adaptive block length should hold the observed type-I rate well below the phi=0.7 default of 14.25% measured with a fixed 7-day block (regression: block=7 alone measured ~16-17% on this scenario)', () => {
    const TRIALS = 200
    let falsePositives = 0
    for (let t = 0; t < TRIALS; t++) {
      const seed = `type1-weather-${t}`
      const x = ar1(createSeededRng(`${seed}:x`), 120, 0.9)
      const y = ar1(createSeededRng(`${seed}:y`), 120, 0.9)
      const result = movingBlockBootstrap(x, y, spearman, createSeededRng(`${seed}:boot`), 300)
      if (result!.pValue <= 0.05) falsePositives++
    }
    const rate = falsePositives / TRIALS
    expect(rate).toBeLessThanOrEqual(0.13)
  })

  it('Given a strong genuine monotone relation, should yield a small p-value', () => {
    const rng = createSeededRng('genuine-signal')
    const x = ar1(rng, 120, 0.7)
    const y = x.map((xi) => xi * 1.5 + gaussian(rng) * 0.3)
    const result = movingBlockBootstrap(x, y, spearman, createSeededRng('genuine-boot'), 500)
    expect(result!.pValue).toBeLessThan(0.05)
  })

  it('Given a fixed seed, should be deterministic', () => {
    const rng = createSeededRng('determinism')
    const x = ar1(rng, 90, 0.7)
    const y = ar1(rng, 90, 0.5)
    const a = movingBlockBootstrap(x, y, spearman, createSeededRng('boot'), 300)
    const b = movingBlockBootstrap(x, y, spearman, createSeededRng('boot'), 300)
    expect(a).toEqual(b)
  })

  it('Given fewer than two blocks of data, should return null', () => {
    expect(movingBlockBootstrap([1, 2, 3], [3, 2, 1], spearman, createSeededRng('x'))).toBeNull()
  })
})
