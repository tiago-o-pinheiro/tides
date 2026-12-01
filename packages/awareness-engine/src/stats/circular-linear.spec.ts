import { describe, expect, it } from 'vitest'
import { circularFit, circularLinear } from './circular-linear'
import { spearman } from './spearman'
import { createSeededRng, type SeededRng } from './seeded-rng'

const TWO_PI = Math.PI * 2
const SYNODIC_DAYS = 29.53

const angularDistance = (a: number, b: number): number => {
  const raw = Math.abs(a - b) % TWO_PI
  return Math.min(raw, TWO_PI - raw)
}

const uniformAngles = (rng: SeededRng, n: number): number[] =>
  Array.from({ length: n }, () => rng.next() * TWO_PI)

const lunarProgression = (n: number): number[] =>
  Array.from({ length: n }, (_, day) => ((day % SYNODIC_DAYS) / SYNODIC_DAYS) * TWO_PI)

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

describe('[circularFit]', () => {
  it('Given a phase-locked signal, should recover the peak angle', () => {
    const rng = createSeededRng('fit-peak')
    const theta = uniformAngles(rng, 60)
    const y = theta.map((t) => Math.cos(t - 1.2) + (rng.next() - 0.5) * 0.05)
    const fit = circularFit(theta, y)
    expect(fit!.r2).toBeGreaterThan(0.8)
    expect(angularDistance(fit!.peakAngle, 1.2)).toBeLessThan(0.15)
  })

  it('Given fewer than 5 points, should return null', () => {
    expect(circularFit([0, 1, 2, 3], [1, 2, 3, 4])).toBeNull()
  })
})

describe('[circularLinear]', () => {
  it('Given a signal phase-locked to a peak angle, should recover high R² and the peak', () => {
    const rng = createSeededRng('phase-lock')
    const peak = 2.0
    const theta = uniformAngles(rng, 120)
    const y = theta.map((t) => Math.cos(t - peak) + (rng.next() - 0.5) * 0.1)
    const result = circularLinear(theta, y, createSeededRng('phase-perm'), 500)
    expect(result!.r2).toBeGreaterThan(0.7)
    expect(result!.p).toBeLessThan(0.05)
    expect(angularDistance(result!.peakAngle, peak)).toBeLessThan(0.2)
  })

  it('Given a wraparound-peaked signal, should see high circular R² where linear Spearman goes blind', () => {
    const rng = createSeededRng('wraparound')
    const theta = uniformAngles(rng, 120)
    const y = theta.map((t) => Math.cos(t) + (rng.next() - 0.5) * 0.1)
    const linear = spearman(theta, y)
    const result = circularLinear(theta, y, createSeededRng('wrap-perm'), 500)
    expect(Math.abs(linear!)).toBeLessThan(0.25)
    expect(result!.r2).toBeGreaterThan(0.7)
    expect(angularDistance(result!.peakAngle, 0)).toBeLessThan(0.2)
  })

  it('Given a true lunar progression against AR(1) mood under the null, should not inflate significance', () => {
    for (const seed of ['nova', 'ona', 'mar']) {
      const theta = lunarProgression(120)
      const y = ar1(createSeededRng(`${seed}:y`), 120, 0.7)
      const result = circularLinear(theta, y, createSeededRng(`${seed}:perm`), 500)
      expect(result!.p).toBeGreaterThan(0.05)
    }
  })

  it('Given many independent trials of the lunar-progression-vs-AR(1)-null case, should hold the observed type-I rate near the nominal 5% (regression: LUNAR_BLOCK_LENGTH=15 replacing a 7-day block, which measured 11.75% on this exact scenario)', () => {
    const TRIALS = 200
    const theta = lunarProgression(120)
    let falsePositives = 0
    for (let t = 0; t < TRIALS; t++) {
      const seed = `type1-lunar-${t}`
      const y = ar1(createSeededRng(`${seed}:y`), 120, 0.7)
      const result = circularLinear(theta, y, createSeededRng(`${seed}:perm`), 300)
      if (result!.p <= 0.05) falsePositives++
    }
    const rate = falsePositives / TRIALS
    expect(rate).toBeLessThanOrEqual(0.09)
  })

  it('Given pure noise, should return small R² and a high p-value', () => {
    const rng = createSeededRng('circular-noise')
    const theta = uniformAngles(rng, 120)
    const y = theta.map(() => rng.next())
    const result = circularLinear(theta, y, createSeededRng('noise-perm'), 500)
    expect(result!.r2).toBeLessThan(0.1)
    expect(result!.p).toBeGreaterThan(0.05)
  })

  it('Given a fixed seed, should be deterministic', () => {
    const rng = createSeededRng('det-theta')
    const theta = uniformAngles(rng, 60)
    const y = theta.map((t) => Math.cos(t) + rng.next() * 0.2)
    const a = circularLinear(theta, y, createSeededRng('det'), 300)
    const b = circularLinear(theta, y, createSeededRng('det'), 300)
    expect(a).toEqual(b)
  })

  it('Given fewer than two blocks of data, should return null', () => {
    const theta = Array.from({ length: 13 }, (_, i) => i * 0.4)
    const y = theta.map((t) => Math.cos(t))
    expect(circularLinear(theta, y, createSeededRng('tiny'))).toBeNull()
  })
})
