import { describe, expect, it } from 'vitest'
import { clusterByLabelOverlap } from './cluster-by-label-overlap'

type Fact = { readonly id: string; readonly at: number; readonly labels: readonly string[] }

const fact = (id: string, at: number, labels: readonly string[]): Fact => ({ id, at, labels })
const options = { timeOf: (f: Fact): number => f.at, labelsOf: (f: Fact): readonly string[] => f.labels }
const view = (clusters: ReturnType<typeof clusterByLabelOverlap<Fact>>) =>
  clusters.map((c) => ({ members: c.members.map((m) => m.id), labels: c.labels }))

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

describe('[clusterByLabelOverlap]', () => {
  it('Given overlapping labels, should join them oldest to newest with sorted labels', () => {
    const result = clusterByLabelOverlap([fact('b', 2, ['y', 'x']), fact('a', 1, ['x'])], options)
    expect(view(result)).toEqual([{ members: ['a', 'b'], labels: ['x', 'y'] }])
  })

  it('Given no overlap, should start separate clusters ordered newest first', () => {
    const result = clusterByLabelOverlap([fact('a', 1, ['x']), fact('b', 2, ['y'])], options)
    expect(view(result).map((c) => c.members)).toEqual([['b'], ['a']])
  })

  it('Given an empty label set, should start its own cluster and never join', () => {
    const result = clusterByLabelOverlap([fact('a', 1, ['x']), fact('blank', 2, []), fact('c', 3, ['x'])], options)
    expect(view(result)).toEqual([
      { members: ['a', 'c'], labels: ['x'] },
      { members: ['blank'], labels: [] },
    ])
  })

  it('Given empty-string and duplicate labels, should ignore blanks and dedupe', () => {
    const result = clusterByLabelOverlap([fact('a', 1, ['', 'x', 'x']), fact('b', 2, [''])], options)
    expect(view(result)).toEqual([
      { members: ['b'], labels: [] },
      { members: ['a'], labels: ['x'] },
    ])
  })

  it('Given a fact sharing more labels with one cluster, should join that cluster', () => {
    const result = clusterByLabelOverlap(
      [fact('a', 1, ['x']), fact('b', 2, ['y', 'z']), fact('c', 3, ['x', 'y', 'z'])],
      options,
    )
    expect(view(result)).toEqual([
      { members: ['b', 'c'], labels: ['x', 'y', 'z'] },
      { members: ['a'], labels: ['x'] },
    ])
  })

  it('Given equal overlap with two clusters, should join the one with the more recent newest member', () => {
    const result = clusterByLabelOverlap([fact('a', 1, ['x']), fact('b', 2, ['y']), fact('c', 3, ['x', 'y'])], options)
    expect(view(result)).toEqual([
      { members: ['b', 'c'], labels: ['x', 'y'] },
      { members: ['a'], labels: ['x'] },
    ])
  })

  it('Given a full tie on overlap and newest time, should keep the earliest created cluster', () => {
    const result = clusterByLabelOverlap(
      [fact('a', 1, ['x']), fact('b', 1, ['y']), fact('c', 2, ['x', 'y'])],
      options,
    )
    expect(view(result).find((c) => c.members.includes('c'))?.members).toEqual(['a', 'c'])
  })

  it('Given a bridge fact, should never merge two existing clusters', () => {
    const result = clusterByLabelOverlap(
      [fact('a', 1, ['x']), fact('b', 2, ['y']), fact('bridge', 3, ['x', 'y']), fact('d', 4, ['x'])],
      options,
    )
    expect(view(result).map((c) => c.members)).toEqual([['b', 'bridge', 'd'], ['a']])
  })

  it('Given equal times, should keep input order for members and creation order for clusters', () => {
    const result = clusterByLabelOverlap([fact('p', 5, ['x']), fact('q', 5, ['x']), fact('r', 5, ['y']), fact('s', 5, ['z'])], options)
    expect(view(result).map((c) => c.members)).toEqual([['p', 'q'], ['r'], ['s']])
  })

  it('Given non-finite times, should drop those items', () => {
    const result = clusterByLabelOverlap(
      [fact('nan', Number.NaN, ['x']), fact('inf', Infinity, ['x']), fact('ninf', -Infinity, ['x']), fact('a', 1, ['x'])],
      options,
    )
    expect(view(result)).toEqual([{ members: ['a'], labels: ['x'] }])
  })

  it('Given no items, should return an empty array', () => {
    expect(clusterByLabelOverlap([], options)).toEqual([])
  })

  it('Given deep-frozen input, should not mutate it', () => {
    const facts = deepFreeze([fact('b', 2, ['y', 'x']), fact('a', 1, ['x'])])
    expect(() => clusterByLabelOverlap(facts, options)).not.toThrow()
    expect(facts.map((f) => f.id)).toEqual(['b', 'a'])
    expect(facts[0]?.labels).toEqual(['y', 'x'])
  })

  it('Given shuffled input with distinct times, should return the same clusters', () => {
    const facts = [
      fact('a', 1, ['x']),
      fact('b', 2, ['y']),
      fact('c', 3, ['x', 'z']),
      fact('d', 4, []),
      fact('e', 5, ['y', 'z']),
      fact('f', 6, ['q']),
      fact('g', 7, ['x', 'q']),
    ]
    const expected = view(clusterByLabelOverlap(facts, options))
    for (let seed = 1; seed <= 20; seed++) expect(view(clusterByLabelOverlap(shuffled(facts, seed), options))).toEqual(expected)
  })
})
