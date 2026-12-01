import { describe, expect, it } from 'vitest'
import { unanimousSide } from './unanimous-side'

const deepFreeze = <T>(value: T): T => {
  if (typeof value === 'object' && value !== null) Object.freeze(value)
  return value
}

describe('[unanimousSide]', () => {
  it('Given no values, should return null', () => {
    expect(unanimousSide([], 3)).toBeNull()
    expect(unanimousSide([], 3, 1)).toBeNull()
  })

  it('Given every value above, should return above', () => {
    expect(unanimousSide([4, 5, 9], 3)).toBe('above')
  })

  it('Given every value below, should return below', () => {
    expect(unanimousSide([1, 2, 0], 3)).toBe('below')
  })

  it('Given a mix, should return null', () => {
    expect(unanimousSide([1, 5], 3)).toBeNull()
  })

  it('Given a value equal to the reference and no gap, should return null', () => {
    expect(unanimousSide([3, 4], 3)).toBeNull()
    expect(unanimousSide([3, 2], 3)).toBeNull()
  })

  it('Given a minGap, should include values exactly at the gap', () => {
    expect(unanimousSide([4, 5], 3, 1)).toBe('above')
    expect(unanimousSide([2, 1], 3, 1)).toBe('below')
  })

  it('Given a value short of the minGap, should return null', () => {
    expect(unanimousSide([3.5, 5], 3, 1)).toBeNull()
    expect(unanimousSide([2.5, 1], 3, 1)).toBeNull()
  })

  it('Given a minGap of 1, should match a plain difference of at least 1 on both sides', () => {
    for (const reference of [2, 2.5, 3]) {
      for (const values of [[3, 4], [4, 5], [2, 1], [1.5, 0], [3.5]]) {
        const above = values.every((value) => value - reference >= 1)
        const below = values.every((value) => reference - value >= 1)
        expect(unanimousSide(values, reference, 1)).toBe(above ? 'above' : below ? 'below' : null)
      }
    }
  })

  it('Given equal values (ties), should treat them the same', () => {
    expect(unanimousSide([5, 5, 5], 3)).toBe('above')
  })

  it('Given a NaN value or NaN reference, should return null', () => {
    expect(unanimousSide([4, Number.NaN], 3)).toBeNull()
    expect(unanimousSide([4, 5], Number.NaN)).toBeNull()
    expect(unanimousSide([Number.NaN], 3, 1)).toBeNull()
  })

  it('Given infinite values, should compare them literally', () => {
    expect(unanimousSide([Infinity, 5], 3)).toBe('above')
    expect(unanimousSide([-Infinity], 3)).toBe('below')
    expect(unanimousSide([Infinity, -Infinity], 3)).toBeNull()
  })

  it('Given deep-frozen input, should not mutate it', () => {
    const values = deepFreeze([5, 4, 6])
    expect(unanimousSide(values, 3, 1)).toBe('above')
    expect(values).toEqual([5, 4, 6])
  })

  it('Given the same values in any order, should return the same side', () => {
    const values = [4, 9, 5, 7]
    const permutations = [[...values].reverse(), [5, 4, 7, 9], [9, 7, 5, 4]]
    for (const permutation of permutations) expect(unanimousSide(permutation, 3, 1)).toBe('above')
  })
})
