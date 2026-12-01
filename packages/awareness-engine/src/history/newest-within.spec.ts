import { describe, expect, it } from 'vitest'
import { findPrevious, newestWithin } from './newest-within'

type Row = { readonly id: string; readonly age: number; readonly ok?: boolean }

const row = (id: string, age: number, ok = true): Row => ({ id, age, ok })
const ageOf = (r: Row): number => r.age
const ids = (rows: readonly Row[]): string[] => rows.map((r) => r.id)

const deepFreeze = <T>(value: T): T => {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value)
    for (const child of Object.values(value)) deepFreeze(child)
  }
  return value
}

const shuffled = <T>(values: readonly T[], seed: number): T[] => {
  const copy = [...values]
  let state = seed
  for (let index = copy.length - 1; index > 0; index--) {
    state = (state * 1664525 + 1013904223) % 4294967296
    const pick = state % (index + 1)
    ;[copy[index], copy[pick]] = [copy[pick]!, copy[index]!]
  }
  return copy
}

describe('[newestWithin]', () => {
  it('Given unordered items, should return them newest first', () => {
    expect(ids(newestWithin([row('c', 3), row('a', 1), row('b', 2)], { ageOf }))).toEqual(['a', 'b', 'c'])
  })

  it('Given minAge, should skip younger items and keep walking', () => {
    expect(ids(newestWithin([row('a', 0), row('b', 1), row('c', 2)], { ageOf, minAge: 1 }))).toEqual(['b', 'c'])
  })

  it('Given a negative age and the default minAge, should include it first', () => {
    expect(ids(newestWithin([row('a', 1), row('future', -2)], { ageOf }))).toEqual(['future', 'a'])
  })

  it('Given maxAge, should include an item exactly at maxAge', () => {
    expect(ids(newestWithin([row('a', 1), row('b', 5), row('c', 6)], { ageOf, maxAge: 5 }))).toEqual(['a', 'b'])
  })

  it('Given an item past maxAge, should stop the walk so an accepted older item is not returned', () => {
    const accepted: string[] = []
    const result = newestWithin([row('a', 1, false), row('b', 6, false), row('c', 7, true)], {
      ageOf,
      maxAge: 5,
      accept: (r) => {
        accepted.push(r.id)
        return r.ok === true
      },
    })
    expect(result).toEqual([])
    expect(accepted).toEqual(['a'])
  })

  it('Given accept, should skip rejected items and continue to older ones', () => {
    expect(ids(newestWithin([row('a', 1, false), row('b', 2), row('c', 3)], { ageOf, accept: (r) => r.ok === true }))).toEqual([
      'b',
      'c',
    ])
  })

  it('Given a limit, should stop collecting once it is reached', () => {
    const seen: string[] = []
    const result = newestWithin([row('a', 1), row('b', 2), row('c', 3)], {
      ageOf,
      limit: 2,
      accept: (r) => {
        seen.push(r.id)
        return true
      },
    })
    expect(ids(result)).toEqual(['a', 'b'])
    expect(seen).toEqual(['a', 'b'])
  })

  it('Given limit zero, should return nothing', () => {
    expect(newestWithin([row('a', 1)], { ageOf, limit: 0 })).toEqual([])
  })

  it('Given equal ages, should keep input order', () => {
    expect(ids(newestWithin([row('x', 2), row('y', 1), row('z', 2), row('w', 1)], { ageOf }))).toEqual(['y', 'w', 'x', 'z'])
  })

  it('Given non-finite ages, should drop those items', () => {
    const items = [row('nan', Number.NaN), row('inf', Infinity), row('neg', -Infinity), row('a', 1)]
    expect(ids(newestWithin(items, { ageOf }))).toEqual(['a'])
  })

  it('Given non-finite ages, should not call accept for them', () => {
    const seen: string[] = []
    newestWithin([row('nan', Number.NaN), row('a', 1)], {
      ageOf,
      accept: (r) => {
        seen.push(r.id)
        return true
      },
    })
    expect(seen).toEqual(['a'])
  })

  it('Given empty input, should return an empty array', () => {
    expect(newestWithin([], { ageOf })).toEqual([])
  })

  it('Given deep-frozen input, should not mutate it', () => {
    const items = deepFreeze([row('b', 2), row('a', 1), row('c', 3)])
    expect(() => newestWithin(items, { ageOf, limit: 2 })).not.toThrow()
    expect(items.map((r) => r.id)).toEqual(['b', 'a', 'c'])
  })

  it('Given shuffled input with distinct ages, should return the same result', () => {
    const items = Array.from({ length: 12 }, (_, index) => row(`r${index}`, index * 1.5 - 3, index % 3 !== 0))
    const options = { ageOf, minAge: 0, maxAge: 12, limit: 4, accept: (r: Row) => r.ok === true }
    const expected = ids(newestWithin(items, options))
    for (let seed = 1; seed <= 20; seed++) {
      expect(ids(newestWithin(shuffled(items, seed), options))).toEqual(expected)
    }
  })
})

describe('[findPrevious]', () => {
  it('Given matches, should return the newest accepted one', () => {
    expect(findPrevious([row('a', 3), row('b', 1, false), row('c', 2)], { ageOf, accept: (r) => r.ok === true })?.id).toBe('c')
  })

  it('Given no match, should return null', () => {
    expect(findPrevious([row('a', 9)], { ageOf, maxAge: 5 })).toBeNull()
    expect(findPrevious([], { ageOf })).toBeNull()
  })

  it('Given a caller limit, should still return a single item', () => {
    expect(findPrevious([row('a', 1), row('b', 2)], { ageOf, limit: 5 })?.id).toBe('a')
  })

  it('Given equal ages, should return the first in input order', () => {
    expect(findPrevious([row('x', 1), row('y', 1)], { ageOf })?.id).toBe('x')
  })

  it('Given non-finite ages, should ignore them', () => {
    expect(findPrevious([row('nan', Number.NaN)], { ageOf })).toBeNull()
  })

  it('Given deep-frozen input, should not mutate it', () => {
    const items = deepFreeze([row('b', 2), row('a', 1)])
    expect(findPrevious(items, { ageOf })?.id).toBe('a')
    expect(items.map((r) => r.id)).toEqual(['b', 'a'])
  })

  it('Given shuffled input, should return the same item', () => {
    const items = Array.from({ length: 10 }, (_, index) => row(`r${index}`, index + 0.5))
    for (let seed = 1; seed <= 10; seed++) expect(findPrevious(shuffled(items, seed), { ageOf, minAge: 2 })?.id).toBe('r2')
  })
})
