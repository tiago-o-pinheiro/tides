import { describe, expect, it } from 'vitest'
import { benjaminiHochberg } from './bh-fdr'

describe('[benjaminiHochberg]', () => {
  it('Given the textbook fixture, should identify the known survivors at q = 0.05', () => {
    const items = [
      { id: 'a', p: 0.001 },
      { id: 'b', p: 0.01 },
      { id: 'c', p: 0.02 },
      { id: 'd', p: 0.5 },
      { id: 'e', p: 0.6 },
    ]
    const result = benjaminiHochberg(items, 0.05)
    expect(new Set(result.survivors)).toEqual(new Set(['a', 'b', 'c']))
    expect(result.qValues.get('c')).toBeCloseTo(0.0333333, 5)
  })

  it('Given the textbook fixture, should report monotone q-values', () => {
    const items = [
      { id: 'a', p: 0.001 },
      { id: 'b', p: 0.008 },
      { id: 'c', p: 0.039 },
    ]
    const result = benjaminiHochberg(items, 0.05)
    expect(result.qValues.get('a')).toBeCloseTo(0.003, 10)
    expect(result.qValues.get('b')).toBeCloseTo(0.012, 10)
    expect(result.qValues.get('c')).toBeCloseTo(0.039, 10)
  })

  it('Given p-values whose raw (m/rank)*p is NOT monotone (a dip in the middle ranks), should still enforce non-decreasing q-values via the running minimum', () => {
    // Sorted ascending by p: c(rank1)=0.001, a(rank2)=0.03, b(rank3)=0.04,
    // e(rank4)=0.05, d(rank5)=0.2. Raw (m/rank)*p: 0.005, 0.075, 0.0667,
    // 0.0625, 0.2 — ranks 2-4 dip (0.075 -> 0.0667 -> 0.0625) before rank 5
    // climbs again. A naive per-rank (m/rank)*p without the running minimum
    // would report that dip verbatim and violate monotonicity.
    const items = [
      { id: 'a', p: 0.03 },
      { id: 'b', p: 0.04 },
      { id: 'c', p: 0.001 },
      { id: 'd', p: 0.2 },
      { id: 'e', p: 0.05 },
    ]
    const result = benjaminiHochberg(items, 0.05)

    expect(result.qValues.get('c')).toBeCloseTo(0.005, 10)
    expect(result.qValues.get('a')).toBeCloseTo(0.0625, 10)
    expect(result.qValues.get('b')).toBeCloseTo(0.0625, 10)
    expect(result.qValues.get('e')).toBeCloseTo(0.0625, 10)
    expect(result.qValues.get('d')).toBeCloseTo(0.2, 10)

    const sortedByP = [...items].sort((x, y) => x.p - y.p)
    const qInRankOrder = sortedByP.map((item) => result.qValues.get(item.id)!)
    for (let i = 1; i < qInRankOrder.length; i++) {
      expect(qInRankOrder[i]!).toBeGreaterThanOrEqual(qInRankOrder[i - 1]!)
    }
  })

  it('Given empty input, should return no survivors and an empty map', () => {
    const result = benjaminiHochberg([], 0.05)
    expect(result.survivors).toEqual([])
    expect(result.qValues.size).toBe(0)
  })

  it('Given all-null (uniformly high) p-values, should surface nothing', () => {
    const items = [
      { id: 'a', p: 0.4 },
      { id: 'b', p: 0.6 },
      { id: 'c', p: 0.9 },
    ]
    const result = benjaminiHochberg(items, 0.05)
    expect(result.survivors).toEqual([])
    expect(result.qValues.get('c')).toBeCloseTo(0.9, 10)
  })
})
