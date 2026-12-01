import { describe, expect, it } from 'vitest'
import { areHouseCuspsMonotonic } from './are-house-cusps-monotonic'

const TROMSO = [119.1, 288.7, 292.4, 121.1, 135.9, 196.2, 299.1, 108.7, 112.4, 301.1, 315.9, 16.2]

describe('[areHouseCuspsMonotonic]', () => {
  it('accepts one unequal circuit that crosses 0° once', () => {
    expect(areHouseCuspsMonotonic([300, 324, 347, 8, 36, 68, 101, 134, 168, 204, 239, 270])).toBe(true)
  })

  it('rejects the non-monotonic Tromsø cusp set', () => {
    expect(areHouseCuspsMonotonic(TROMSO)).toBe(false)
  })

  it('rejects duplicate, malformed, and non-finite cusps', () => {
    const equal = Array.from({ length: 12 }, (_, i) => i * 30)
    expect(areHouseCuspsMonotonic([...equal.slice(0, 5), equal[4]!, ...equal.slice(6)])).toBe(false)
    expect(areHouseCuspsMonotonic(equal.slice(0, 11))).toBe(false)
    expect(areHouseCuspsMonotonic([...equal.slice(0, 11), Number.NaN])).toBe(false)
  })
})
