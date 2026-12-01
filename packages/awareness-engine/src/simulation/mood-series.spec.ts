import { describe, expect, it } from 'vitest'
import { createSeededRng } from '../stats/seeded-rng'
import { spearman } from '../stats/spearman'
import { autocorrelatedMood, breakMoodWeatherLink } from './mood-series'

const lag1 = (series: number[]): number =>
  spearman(series.slice(0, -1), series.slice(1)) ?? 0

describe('[autocorrelatedMood]', () => {
  it('Given a seed, should produce integer intensities inside the mood dial range', () => {
    const series = autocorrelatedMood(400, createSeededRng('mood'))
    expect(series).toHaveLength(400)
    for (const value of series) {
      expect(Number.isInteger(value)).toBe(true)
      expect(value).toBeGreaterThanOrEqual(1)
      expect(value).toBeLessThanOrEqual(5)
    }
  })

  it('Given the same seed, should be reproducible', () => {
    expect(autocorrelatedMood(50, createSeededRng('same'))).toEqual(
      autocorrelatedMood(50, createSeededRng('same')),
    )
  })

  it('Given day-to-day persistence, should be positively autocorrelated', () => {
    expect(lag1(autocorrelatedMood(2000, createSeededRng('persist')))).toBeGreaterThan(0.15)
  })
})

describe('[breakMoodWeatherLink]', () => {
  it('Given the shuffle method, should keep the multiset of intensities intact', () => {
    const series = autocorrelatedMood(300, createSeededRng('shuffle-source'))
    const nulled = breakMoodWeatherLink(series, 'shuffle', createSeededRng('shuffle'))
    expect([...nulled].sort()).toEqual([...series].sort())
    expect(nulled).not.toEqual(series)
  })

  it('Given the shuffle method, should destroy the mood autocorrelation', () => {
    const series = autocorrelatedMood(2000, createSeededRng('shuffle-ac-source'))
    const nulled = breakMoodWeatherLink(series, 'shuffle', createSeededRng('shuffle-ac'))
    expect(Math.abs(lag1(nulled))).toBeLessThan(0.1)
  })

  it('Given the circular-shift method, should preserve the mood autocorrelation', () => {
    const series = autocorrelatedMood(2000, createSeededRng('shift-source'))
    const nulled = breakMoodWeatherLink(series, 'circular-shift', createSeededRng('shift'))
    expect([...nulled].sort()).toEqual([...series].sort())
    expect(lag1(nulled)).toBeGreaterThan(0.15)
  })
})
