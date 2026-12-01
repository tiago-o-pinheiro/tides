import { describe, expect, it } from 'vitest'
import {
  BLOCK_LENGTH,
  adaptiveBlockLength,
  adaptiveBlockLengthForLabels,
  blockLengthForAutocorrelation,
  blockResample,
  lag1Autocorrelation,
  labelPersistence,
} from './block-resample'
import { createSeededRng } from './seeded-rng'

describe('[blockResample]', () => {
  it('Given a series, should return a same-length series drawn from contiguous blocks', () => {
    const source = Array.from({ length: 30 }, (_, i) => i)
    const out = blockResample(source, createSeededRng('blocks'))
    expect(out).toHaveLength(30)
    for (let i = 0; i < out!.length - 1; i++) {
      const a = out![i]!
      const b = out![i + 1]!
      const withinBlock = b === a + 1
      const blockBoundary = (i + 1) % BLOCK_LENGTH === 0
      expect(withinBlock || blockBoundary).toBe(true)
    }
  })

  it('Given the same seed, should be deterministic', () => {
    const source = Array.from({ length: 40 }, (_, i) => i * 2)
    expect(blockResample(source, createSeededRng('det'))).toEqual(
      blockResample(source, createSeededRng('det')),
    )
  })

  it('Given a series shorter than one block, should return null', () => {
    expect(blockResample([1, 2, 3], createSeededRng('short'))).toBeNull()
  })
})

describe('[lag1Autocorrelation]', () => {
  it('Given a perfectly repeating alternation, should report strong negative autocorrelation', () => {
    const series = Array.from({ length: 40 }, (_, i) => (i % 2 === 0 ? 1 : -1))
    expect(lag1Autocorrelation(series)).toBeLessThan(-0.9)
  })

  it('Given a monotone ramp, should report strong positive autocorrelation', () => {
    const series = Array.from({ length: 40 }, (_, i) => i)
    expect(lag1Autocorrelation(series)).toBeGreaterThan(0.9)
  })

  it('Given a constant series, should return 0 rather than dividing by zero', () => {
    expect(lag1Autocorrelation(Array(10).fill(5))).toBe(0)
  })

  it('Given fewer than 3 points, should return 0', () => {
    expect(lag1Autocorrelation([1, 2])).toBe(0)
  })
})

describe('[blockLengthForAutocorrelation]', () => {
  it('Given phi near 0 (white noise), should return the base block length', () => {
    expect(blockLengthForAutocorrelation(0.05)).toBe(BLOCK_LENGTH)
  })

  it('Given phi in weather territory (0.85-0.92), should return the longest rung', () => {
    expect(blockLengthForAutocorrelation(0.9)).toBe(24)
    expect(blockLengthForAutocorrelation(0.87)).toBe(24)
  })

  it('Given the ladder, should be monotone non-decreasing as |phi| rises', () => {
    const phis = [0, 0.2, 0.4, 0.6, 0.75, 0.9, 0.99]
    const lengths = phis.map(blockLengthForAutocorrelation)
    for (let i = 1; i < lengths.length; i++) {
      expect(lengths[i]!).toBeGreaterThanOrEqual(lengths[i - 1]!)
    }
  })

  it('Given a negative phi of the same magnitude, should return the same block length as its positive counterpart', () => {
    expect(blockLengthForAutocorrelation(-0.9)).toBe(blockLengthForAutocorrelation(0.9))
  })
})

describe('[adaptiveBlockLength]', () => {
  it('Given a strongly autocorrelated series, should return a block length longer than the floor', () => {
    const series = Array.from({ length: 60 }, (_, i) => i * 0.1 + Math.sin(i * 0.05))
    expect(adaptiveBlockLength(series)).toBeGreaterThan(BLOCK_LENGTH)
  })

  it('Given a white-noise-like alternating series, should not drop below the floor', () => {
    const series = Array.from({ length: 60 }, (_, i) => (i % 2 === 0 ? 1 : -1))
    expect(adaptiveBlockLength(series)).toBeGreaterThanOrEqual(BLOCK_LENGTH)
  })
})

describe('[labelPersistence]', () => {
  it('Given a series that never switches label, should report full persistence', () => {
    const labels = [...Array(30).fill('clear'), ...Array(30).fill('rain')]
    expect(labelPersistence(labels)).toBeGreaterThan(0.95)
  })

  it('Given labels shuffled independently of order, should report near zero', () => {
    const rng = createSeededRng('shuffled-labels')
    const cells = ['clear', 'cloud', 'rain']
    const labels = Array.from({ length: 400 }, () => cells[rng.nextInt(cells.length)]!)
    expect(Math.abs(labelPersistence(labels))).toBeLessThan(0.12)
  })

  it('Given a strict alternation, should report negative persistence', () => {
    const labels = Array.from({ length: 40 }, (_, i) => (i % 2 === 0 ? 'day' : 'night'))
    expect(labelPersistence(labels)).toBeLessThan(-0.9)
  })

  it('Given a single-label series, should return 0 rather than dividing by zero', () => {
    expect(labelPersistence(Array(20).fill('clear'))).toBe(0)
  })

  it('Given fewer than 3 labels, should return 0', () => {
    expect(labelPersistence(['a', 'b'])).toBe(0)
  })
})

describe('[adaptiveBlockLengthForLabels]', () => {
  it('Given weather-like labels that sit in one kind for days, should climb well above the floor', () => {
    const rng = createSeededRng('sticky-weather')
    const cells = ['clear', 'cloud', 'rain']
    let current = cells[0]!
    const labels = Array.from({ length: 120 }, () => {
      if (rng.next() > 0.9) current = cells[rng.nextInt(cells.length)]!
      return current
    })
    expect(adaptiveBlockLengthForLabels(labels)).toBeGreaterThanOrEqual(18)
  })

  it('Given order-independent labels, should stay at the floor', () => {
    const rng = createSeededRng('unsticky-weather')
    const cells = ['clear', 'cloud', 'rain']
    const labels = Array.from({ length: 400 }, () => cells[rng.nextInt(cells.length)]!)
    expect(adaptiveBlockLengthForLabels(labels)).toBe(BLOCK_LENGTH)
  })
})
