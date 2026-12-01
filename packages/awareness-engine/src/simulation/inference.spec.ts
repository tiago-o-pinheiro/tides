import { describe, expect, it } from 'vitest'
import { clusterBootstrapDifference, mcnemarExactP, wilsonInterval, type PairedOutcome } from './inference'

describe('[wilsonInterval]', () => {
  it('Given zero successes, should return an interval anchored at zero with a real upper bound', () => {
    const interval = wilsonInterval(0, 100)
    expect(interval.low).toBe(0)
    expect(interval.high).toBeGreaterThan(0.02)
    expect(interval.high).toBeLessThan(0.05)
  })

  it('Given a mid proportion, should bracket it', () => {
    const interval = wilsonInterval(50, 200)
    expect(interval.low).toBeLessThan(0.25)
    expect(interval.high).toBeGreaterThan(0.25)
  })
})

describe('[mcnemarExactP]', () => {
  it('Given no discordant users, should report no evidence of a difference', () => {
    expect(mcnemarExactP(0, 0)).toBe(1)
  })

  it('Given a balanced discordance, should report a p-value near one', () => {
    expect(mcnemarExactP(10, 10)).toBeGreaterThan(0.9)
  })

  it('Given a one-sided discordance, should match the exact binomial tail', () => {
    expect(mcnemarExactP(0, 10)).toBeCloseTo(2 * 0.5 ** 10, 6)
  })
})

describe('[clusterBootstrapDifference]', () => {
  const outcomes = (clusters: number, perCluster: number, proposedExtra: boolean): PairedOutcome[] => {
    const rows: PairedOutcome[] = []
    for (let c = 0; c < clusters; c += 1) {
      for (let i = 0; i < perCluster; i += 1) {
        rows.push({ clusterId: `c${c}`, baseline: i === 0, proposed: i === 0 || (proposedExtra && i === 1) })
      }
    }
    return rows
  }

  it('Given identical outcomes, should report a zero difference and an interval containing zero', () => {
    const result = clusterBootstrapDifference(outcomes(20, 10, false), 500, 'zero')
    expect(result.difference).toBe(0)
    expect(result.interval.low).toBeLessThanOrEqual(0)
    expect(result.interval.high).toBeGreaterThanOrEqual(0)
  })

  it('Given the proposed arm surfacing strictly more, should report a positive difference', () => {
    const result = clusterBootstrapDifference(outcomes(20, 10, true), 500, 'positive')
    expect(result.difference).toBeCloseTo(0.1, 6)
    expect(result.interval.low).toBeGreaterThan(0)
  })
})
