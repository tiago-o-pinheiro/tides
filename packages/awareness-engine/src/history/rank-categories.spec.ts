import { describe, expect, it } from 'vitest'
import { rankCategories } from './rank-categories'

const deepFreeze = <T>(value: T): T => {
  if (typeof value === 'object' && value !== null) Object.freeze(value)
  return value
}

describe('[rankCategories]', () => {
  it('Given a sequence, should rank by count descending with the last index', () => {
    expect(rankCategories([0, 1, 1, 2, 1, 0], [0, 1, 2])).toEqual([
      { category: 1, count: 3, lastIndex: 4 },
      { category: 0, count: 2, lastIndex: 5 },
      { category: 2, count: 1, lastIndex: 3 },
    ])
  })

  it('Given tied counts, should prefer the more recent lastIndex', () => {
    expect(rankCategories([0, 1, 0, 1, 2, 2], [0, 1, 2]).map((t) => t.category)).toEqual([2, 1, 0])
  })

  it('Given tied counts and tied recency (none seen), should follow category order', () => {
    expect(rankCategories([], ['c', 'a', 'b'])).toEqual([
      { category: 'c', count: 0, lastIndex: -1 },
      { category: 'a', count: 0, lastIndex: -1 },
      { category: 'b', count: 0, lastIndex: -1 },
    ])
  })

  it('Given categories listed in another order, should break full ties by that order', () => {
    expect(rankCategories([], [2, 0, 1]).map((t) => t.category)).toEqual([2, 0, 1])
  })

  it('Given zero-count categories, should include them after the seen ones', () => {
    expect(rankCategories([3, 3], [0, 3, 4]).map((t) => [t.category, t.count])).toEqual([[3, 2], [0, 0], [4, 0]])
  })

  it('Given values outside categories, should ignore them', () => {
    expect(rankCategories([9, 'x', null, undefined, 1], [1])).toEqual([{ category: 1, count: 1, lastIndex: 4 }])
  })

  it('Given NaN, should match by SameValueZero', () => {
    expect(rankCategories([Number.NaN, 0, -0], [Number.NaN, 0])).toEqual([
      { category: 0, count: 2, lastIndex: 2 },
      { category: Number.NaN, count: 1, lastIndex: 0 },
    ])
  })

  it('Given the same counts, should resolve by sequence order, not by shuffling', () => {
    expect(rankCategories([0, 1], [0, 1]).map((t) => t.category)).toEqual([1, 0])
    expect(rankCategories([1, 0], [0, 1]).map((t) => t.category)).toEqual([0, 1])
  })

  it('Given deep-frozen input, should not mutate it', () => {
    const sequence = deepFreeze([1, 0, 1])
    const categories = deepFreeze([0, 1])
    expect(() => rankCategories(sequence, categories)).not.toThrow()
    expect(sequence).toEqual([1, 0, 1])
    expect(categories).toEqual([0, 1])
  })

  it('Given an empty sequence and no categories, should return an empty array', () => {
    expect(rankCategories([], [])).toEqual([])
  })

  it('Given the same inputs twice, should return equal results', () => {
    const sequence = [2, 0, 2, 1, 0]
    expect(rankCategories(sequence, [0, 1, 2])).toEqual(rankCategories(sequence, [0, 1, 2]))
  })
})
