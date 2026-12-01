import { describe, expect, it } from 'vitest'
import { safeRadialRadius } from './safe-radial-radius'

describe('[safeRadialRadius]', () => {
  it.each([0, -2, Number.NaN])('Given a non-positive or invalid first-frame radius %s, should floor it above zero', (radius) => {
    expect(safeRadialRadius(radius)).toBe(0.01)
  })

  it('Given a visible radius, should leave it unchanged', () => {
    expect(safeRadialRadius(12.5)).toBe(12.5)
  })
})
