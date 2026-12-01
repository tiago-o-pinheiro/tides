import { describe, expect, it } from 'vitest'
import { pickDaily } from './pick-daily'
import { record } from './fixtures'
import type { Surfaced, SurfacedState } from './select-surfaced'

const surfaced = (key: string, state: SurfacedState = 'unverified'): Surfaced => ({
  hypothesis: record({ key }),
  state,
})

describe('[pickDaily]', () => {
  it('Given no candidates, should return null', () => {
    expect(pickDaily({ candidates: [], previousKey: null })).toBeNull()
  })

  it('Given only confirmed and set-aside candidates, should return null', () => {
    expect(pickDaily({ candidates: [surfaced('a', 'confirmed'), surfaced('b', 'set-aside')], previousKey: null })).toBeNull()
  })

  it('Given no previous pick, should return the first unverified candidate', () => {
    expect(pickDaily({ candidates: [surfaced('a', 'confirmed'), surfaced('b'), surfaced('c')], previousKey: null })).toBe('b')
  })

  it('Given the first candidate was yesterday pick, should rotate to the next', () => {
    expect(pickDaily({ candidates: [surfaced('a'), surfaced('b'), surfaced('c')], previousKey: 'a' })).toBe('b')
  })

  it('Given yesterday pick in the middle, should still return the first other candidate', () => {
    expect(pickDaily({ candidates: [surfaced('a'), surfaced('b')], previousKey: 'b' })).toBe('a')
  })

  it('Given the only candidate was yesterday pick, should keep it', () => {
    expect(pickDaily({ candidates: [surfaced('a')], previousKey: 'a' })).toBe('a')
  })

  it('Given yesterday pick was confirmed since, should ignore it and pick the first unverified', () => {
    expect(pickDaily({ candidates: [surfaced('a', 'confirmed'), surfaced('b')], previousKey: 'a' })).toBe('b')
  })
})

describe('[pickDaily] resting', () => {
  it('Given a resting first candidate, should pick the next', () => {
    expect(pickDaily({ candidates: [surfaced('a'), surfaced('b')], previousKey: null, resting: new Set(['a']) })).toBe('b')
  })

  it('Given every candidate resting, should return null', () => {
    expect(pickDaily({ candidates: [surfaced('a'), surfaced('b')], previousKey: null, resting: new Set(['a', 'b']) })).toBeNull()
  })

  it('Given a resting key that is also yesterday pick, should not surface it to fill the slot', () => {
    expect(pickDaily({ candidates: [surfaced('a')], previousKey: 'a', resting: new Set(['a']) })).toBeNull()
  })

  it('Given the only non-resting candidate is yesterday pick, should keep it', () => {
    expect(pickDaily({ candidates: [surfaced('a'), surfaced('b')], previousKey: 'b', resting: new Set(['a']) })).toBe('b')
  })

  it('Given resting keys that are not candidates, should change nothing', () => {
    expect(pickDaily({ candidates: [surfaced('a')], previousKey: null, resting: new Set(['z']) })).toBe('a')
  })

  it('Given an empty resting set, should behave as before', () => {
    expect(pickDaily({ candidates: [surfaced('a'), surfaced('b')], previousKey: 'a', resting: new Set() })).toBe('b')
  })
})
