import { describe, expect, it } from 'vitest'
import { onewayEffect, permutationOneWay } from './permutation-oneway'
import { adaptiveBlockLengthForLabels, labelPersistence } from './block-resample'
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

const persistentLabels = (rng: SeededRng, n: number, cells: string[], stayProbability: number): string[] => {
  const labels = new Array<string>(n)
  let current = cells[rng.nextInt(cells.length)]!
  for (let i = 0; i < n; i++) {
    if (rng.next() > stayProbability) current = cells[rng.nextInt(cells.length)]!
    labels[i] = current
  }
  return labels
}

describe('[onewayEffect]', () => {
  it('Given identical cell means, should return a strict epsilonSq at or below 0', () => {
    const values = [1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 3]
    const labels = ['a', 'a', 'a', 'b', 'b', 'b', 'a', 'a', 'a', 'b', 'b', 'b']
    const effect = onewayEffect(values, labels)
    expect(effect!.epsilonSq).toBeLessThanOrEqual(0)
  })

  it('Given separated cell means, should return a large epsilonSq with cell summaries', () => {
    const values = [1, 1, 1, 5, 5, 5]
    const labels = ['low', 'low', 'low', 'high', 'high', 'high']
    const effect = onewayEffect(values, labels)
    expect(effect!.epsilonSq).toBeGreaterThan(0.9)
    expect(effect!.cellSummaries).toHaveLength(2)
    expect(effect!.cellSummaries.find((c) => c.label === 'high')!.mean).toBe(5)
    expect(effect!.grandMean).toBe(3)
  })

  it('Given a single cell, should return null', () => {
    expect(onewayEffect([1, 2, 3], ['a', 'a', 'a'])).toBeNull()
  })
})

describe('[permutationOneWay]', () => {
  it('Given identical cell means, should return epsilonSq near 0 and a high p-value', () => {
    const rng = createSeededRng('flat-values')
    const values = Array.from({ length: 60 }, () => 3 + gaussian(rng) * 0.2)
    const labels = Array.from({ length: 60 }, (_, i) => ['a', 'b', 'c'][Math.floor(i / 5) % 3]!)
    const result = permutationOneWay(values, labels, createSeededRng('flat'), 500)
    expect(result!.epsilonSq).toBeLessThan(0.05)
    expect(result!.p).toBeGreaterThan(0.2)
  })

  it('Given strongly separated cell means, should return large epsilonSq and a small p-value', () => {
    const rng = createSeededRng('separated')
    const values: number[] = []
    const labels: string[] = []
    for (let i = 0; i < 60; i++) {
      const low = Math.floor(i / 10) % 2 === 0
      values.push((low ? 1 : 5) + gaussian(rng) * 0.2)
      labels.push(low ? 'low' : 'high')
    }
    const result = permutationOneWay(values, labels, createSeededRng('sep-perm'), 500)
    expect(result!.epsilonSq).toBeGreaterThan(0.5)
    expect(result!.p).toBeLessThan(0.05)
  })

  it('Given persistent regime labels against AR(1) mood under the null, should not inflate significance', () => {
    for (const seed of ['alba', 'brisa', 'calma']) {
      const values = ar1(createSeededRng(`${seed}:y`), 120, 0.7)
      const labels = persistentLabels(createSeededRng(`${seed}:labels`), 120, ['clear', 'cloud', 'rain'], 0.85)
      const result = permutationOneWay(values, labels, createSeededRng(`${seed}:perm`), 500)
      expect(result!.p).toBeGreaterThan(0.05)
    }
  })

  it('Given unequal cell sizes, should still compute', () => {
    const rng = createSeededRng('unequal')
    const values: number[] = []
    const labels: string[] = []
    for (let i = 0; i < 40; i++) {
      values.push(1 + gaussian(rng) * 0.1)
      labels.push('a')
    }
    for (let i = 0; i < 16; i++) {
      values.push(5 + gaussian(rng) * 0.1)
      labels.push('b')
    }
    const result = permutationOneWay(values, labels, createSeededRng('unequal-perm'), 300)
    expect(result).not.toBeNull()
    expect(result!.cells).toBe(2)
    expect(result!.n).toBe(56)
  })

  it('Given a fixed seed, should be deterministic', () => {
    const values = Array.from({ length: 30 }, (_, i) => (i % 5) + 1)
    const labels = Array.from({ length: 30 }, (_, i) => (Math.floor(i / 3) % 2 === 0 ? 'a' : 'b'))
    const a = permutationOneWay(values, labels, createSeededRng('same'), 300)
    const b = permutationOneWay(values, labels, createSeededRng('same'), 300)
    expect(a).not.toBeNull()
    expect(a).toEqual(b)
  })

  it('Given a single populated cell, should return null', () => {
    const values = Array.from({ length: 20 }, (_, i) => i)
    const labels = Array.from({ length: 20 }, () => 'a')
    expect(permutationOneWay(values, labels, createSeededRng('one'))).toBeNull()
  })

  it('Given fewer than two blocks of data, should return null', () => {
    expect(permutationOneWay([1, 2, 3], ['a', 'b', 'a'], createSeededRng('tiny'))).toBeNull()
  })

  it('Given a series too short to hold twice the block its persistence earns, should return null rather than resample from a handful of starts', () => {
    const rng = createSeededRng('short-persistent')
    const values = Array.from({ length: 28 }, () => gaussian(rng))
    const labels = Array.from({ length: 28 }, (_, i) => (i < 20 ? 'a' : 'b'))

    expect(labelPersistence(labels)).toBeGreaterThan(0.85)
    expect(adaptiveBlockLengthForLabels(labels)).toBe(24)
    expect(permutationOneWay(values, labels, createSeededRng('short-perm'), 300)).toBeNull()
  })

  it('Given many independent trials of persistent labels against phi=0.9 AR(1) mood under the null, should hold the observed type-I rate near alpha (a fixed 7-day block measured 0.235 on this scenario, the earned block 0.090)', () => {
    const TRIALS = 200
    let falsePositives = 0
    for (let t = 0; t < TRIALS; t++) {
      const seed = `type1-oneway-${t}`
      const values = ar1(createSeededRng(`${seed}:y`), 120, 0.9)
      const labels = persistentLabels(createSeededRng(`${seed}:labels`), 120, ['clear', 'cloud', 'rain'], 0.9)
      const result = permutationOneWay(values, labels, createSeededRng(`${seed}:perm`), 300)
      if (result !== null && result.p <= 0.05) falsePositives++
    }
    expect(falsePositives / TRIALS).toBeLessThanOrEqual(0.13)
  })

  it('Given a genuine cell separation under the same persistent labels, should keep its power', () => {
    const TRIALS = 100
    let detected = 0
    for (let t = 0; t < TRIALS; t++) {
      const seed = `power-oneway-${t}`
      const rng = createSeededRng(`${seed}:y`)
      const labels = persistentLabels(createSeededRng(`${seed}:labels`), 120, ['clear', 'cloud', 'rain'], 0.8)
      const values = labels.map((label) => (label === 'rain' ? 1 : 0) + gaussian(rng))
      const result = permutationOneWay(values, labels, createSeededRng(`${seed}:perm`), 300)
      if (result !== null && result.p <= 0.05) detected++
    }
    expect(detected / TRIALS).toBeGreaterThanOrEqual(0.9)
  })
})
