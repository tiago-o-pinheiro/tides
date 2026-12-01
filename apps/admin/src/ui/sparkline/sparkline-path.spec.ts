import { describe, expect, it } from 'vitest'
import { sparklinePath } from './sparkline-path'

describe('[sparklinePath]', () => {
  it('Given rising values, should run from the bottom left to the top right of the box', () => {
    expect(sparklinePath([0, 5, 10])).toBe('M0,28 L50,14 L100,0')
  })

  it('Given a flat series, should draw a level line through the middle', () => {
    expect(sparklinePath([3, 3])).toBe('M0,14 L100,14')
  })

  it('Given nothing, should draw nothing', () => {
    expect(sparklinePath([])).toBe('')
  })
})
