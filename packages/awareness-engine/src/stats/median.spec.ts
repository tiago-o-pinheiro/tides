import { describe, expect, it } from 'vitest'
import { median } from './median'

describe('[median]', () => {
  it('Given an odd count, should return the middle value', () => {
    expect(median([5, 1, 3])).toBe(3)
  })

  it('Given an even count, should average the two middle values', () => {
    expect(median([4, 1, 3, 2])).toBe(2.5)
  })

  it('Given input, should not mutate it', () => {
    const values = [3, 1, 2]
    median(values)
    expect(values).toEqual([3, 1, 2])
  })
})
