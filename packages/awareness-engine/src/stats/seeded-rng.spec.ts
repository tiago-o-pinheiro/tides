import { describe, expect, it } from 'vitest'
import { createSeededRng, fnv1a } from './seeded-rng'

const draw = (seed: string, count: number): number[] => {
  const rng = createSeededRng(seed)
  return Array.from({ length: count }, () => rng.next())
}

describe('[createSeededRng]', () => {
  it('Given the same seed, should produce the same sequence', () => {
    expect(draw('tides', 10)).toEqual(draw('tides', 10))
  })

  it('Given different seeds, should produce different sequences', () => {
    expect(draw('tides', 10)).not.toEqual(draw('moon', 10))
  })

  it('Given any seed, should stay within [0, 1)', () => {
    for (const value of draw('barcelona', 500)) {
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })

  it('Given nextInt, should stay within [0, maxExclusive)', () => {
    const rng = createSeededRng('eixample')
    for (let i = 0; i < 500; i++) {
      const value = rng.nextInt(7)
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(7)
      expect(Number.isInteger(value)).toBe(true)
    }
  })
})

describe('[fnv1a]', () => {
  it('Given the same string, should hash deterministically', () => {
    expect(fnv1a('sandstone')).toBe(fnv1a('sandstone'))
  })

  it('Given different strings, should hash differently', () => {
    expect(fnv1a('sandstone')).not.toBe(fnv1a('sage'))
  })
})
