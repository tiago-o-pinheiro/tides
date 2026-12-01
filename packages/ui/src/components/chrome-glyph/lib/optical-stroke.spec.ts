import { describe, expect, it } from 'vitest'
import { opticalStroke } from './optical-stroke'

describe('[opticalStroke]', () => {
  it.each([
    [48, 1.5],
    [20, 1.5],
    [18, 1.5],
    [17, 1.7],
    [14, 1.7],
    [13, 1.9],
    [12, 1.9],
  ])('Given a %s pt glyph, should draw a %s stroke', (size, stroke) => {
    expect(opticalStroke(size)).toBe(stroke)
  })
})
