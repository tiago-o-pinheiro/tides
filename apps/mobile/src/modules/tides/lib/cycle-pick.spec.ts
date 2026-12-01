import { describe, expect, it } from 'vitest'
import { cyclePick } from './cycle-pick'

describe('[cyclePick]', () => {
  it('Given an index inside the list, should return that member', () => {
    expect(cyclePick(['a', 'b', 'c'], 1)).toBe('b')
  })

  it('Given an index past the end, should wrap rather than fall off', () => {
    expect(cyclePick(['a', 'b', 'c'], 4)).toBe('b')
  })

  it('Given a negative index, should wrap forward rather than read backwards', () => {
    expect(cyclePick(['a', 'b', 'c'], -1)).toBe('c')
  })

  it('Given the same index twice, should return the same member', () => {
    expect(cyclePick(['a', 'b'], 7)).toBe(cyclePick(['a', 'b'], 7))
  })
})
