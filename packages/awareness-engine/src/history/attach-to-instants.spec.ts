import { describe, expect, it, vi } from 'vitest'
import { attachToInstants } from './attach-to-instants'

type Item = { readonly id: string; readonly at: number; readonly ok?: boolean }

const item = (id: string, at: number, ok = true): Item => ({ id, at, ok })
const timeOf = (i: Item): number => i.at
const summary = (result: ReturnType<typeof attachToInstants<Item>>) =>
  result.map(({ instantIndex, item: held, distance }) => [instantIndex, held.id, distance])

const deepFreeze = <T>(value: T): T => {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value)
    for (const child of Object.values(value)) deepFreeze(child)
  }
  return value
}

describe('[attachToInstants]', () => {
  it('Given items near instants, should attach each to its nearest instant', () => {
    const result = attachToInstants([item('a', 98), item('b', 205)], { instants: [100, 200], reach: 10, timeOf })
    expect(summary(result)).toEqual([[0, 'a', 2], [1, 'b', 5]])
  })

  it('Given an item exactly at reach, should attach it', () => {
    expect(summary(attachToInstants([item('a', 110)], { instants: [100], reach: 10, timeOf }))).toEqual([[0, 'a', 10]])
  })

  it('Given an item beyond reach, should skip it', () => {
    expect(attachToInstants([item('a', 111)], { instants: [100], reach: 10, timeOf })).toEqual([])
  })

  it('Given several items for one instant, should keep the strictly nearest', () => {
    const result = attachToInstants([item('far', 108), item('near', 102), item('mid', 95)], { instants: [100], reach: 10, timeOf })
    expect(summary(result)).toEqual([[0, 'near', 2]])
  })

  it('Given equal distance to one instant, should keep the earlier item in input order', () => {
    expect(summary(attachToInstants([item('first', 98), item('second', 102)], { instants: [100], reach: 10, timeOf }))).toEqual([
      [0, 'first', 2],
    ])
    expect(summary(attachToInstants([item('second', 102), item('first', 98)], { instants: [100], reach: 10, timeOf }))).toEqual([
      [0, 'second', 2],
    ])
  })

  it('Given an item equidistant from two instants, should pick the lowest index', () => {
    expect(summary(attachToInstants([item('a', 150)], { instants: [100, 200], reach: 100, timeOf }))).toEqual([[0, 'a', 50]])
    expect(summary(attachToInstants([item('a', 150)], { instants: [200, 100], reach: 100, timeOf }))).toEqual([[0, 'a', 50]])
  })

  it('Given instants out of order, should return attachments sorted by instantIndex', () => {
    const result = attachToInstants([item('a', 300), item('b', 100)], { instants: [300, 200, 100], reach: 5, timeOf })
    expect(result.map((r) => r.instantIndex)).toEqual([0, 2])
  })

  it('Given accept, should drop rejected items before they can take an instant', () => {
    const result = attachToInstants([item('rejected', 100, false), item('kept', 104)], {
      instants: [100],
      reach: 10,
      timeOf,
      accept: (i) => i.ok === true,
    })
    expect(summary(result)).toEqual([[0, 'kept', 4]])
  })

  it('Given an item outside reach, should never call accept for it', () => {
    const accept = vi.fn(() => true)
    attachToInstants([item('out', 500), item('in', 101)], { instants: [100], reach: 10, timeOf, accept })
    expect(accept).toHaveBeenCalledTimes(1)
    expect(accept).toHaveBeenCalledWith(expect.objectContaining({ id: 'in' }))
  })

  it('Given non-finite item times, should skip them without calling accept', () => {
    const accept = vi.fn(() => true)
    const result = attachToInstants([item('nan', Number.NaN), item('inf', Infinity), item('ninf', -Infinity)], {
      instants: [100],
      reach: Infinity,
      timeOf,
      accept,
    })
    expect(result).toEqual([])
    expect(accept).not.toHaveBeenCalled()
  })

  it('Given non-finite instants, should never let them win', () => {
    const result = attachToInstants([item('a', 100)], { instants: [Number.NaN, Infinity, 130], reach: 50, timeOf })
    expect(summary(result)).toEqual([[2, 'a', 30]])
  })

  it('Given only non-finite instants or none, should attach nothing', () => {
    expect(attachToInstants([item('a', 100)], { instants: [Number.NaN], reach: Infinity, timeOf })).toEqual([])
    expect(attachToInstants([item('a', 100)], { instants: [], reach: Infinity, timeOf })).toEqual([])
  })

  it('Given no items, should return an empty array', () => {
    expect(attachToInstants([], { instants: [1], reach: 1, timeOf })).toEqual([])
  })

  it('Given deep-frozen input, should not mutate it', () => {
    const items = deepFreeze([item('a', 101), item('b', 99)])
    const instants = deepFreeze([100])
    expect(() => attachToInstants(items, { instants, reach: 5, timeOf })).not.toThrow()
    expect(items.map((i) => i.id)).toEqual(['a', 'b'])
  })
})
