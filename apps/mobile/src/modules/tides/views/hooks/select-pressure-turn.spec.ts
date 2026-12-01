import { describe, expect, it } from 'vitest'
import { selectPressureTurn, type PressureTurnEntry } from './select-pressure-turn'

const NOW = new Date('2026-09-02T19:00:00Z')
const DAY_MS = 86_400_000

const entry = (daysAgo: number, pressureHpa: number | null): PressureTurnEntry => ({
  capturedAt: new Date(NOW.getTime() - daysAgo * DAY_MS).toISOString(),
  pressureHpa,
})

describe('[selectPressureTurn] eligibility', () => {
  it('Given fewer than two entries with pressure, should have nothing to say', () => {
    expect(selectPressureTurn({ entries: [entry(0, 1015)], now: NOW })).toBeNull()
  })

  it('Given the last entry falls outside the recency window, should stay silent', () => {
    const result = selectPressureTurn({ entries: [entry(0, 1000), entry(3, 1020)], now: NOW })
    expect(result).toBeNull()
  })

  it('Given the last entry sits exactly at the recency ceiling, should still speak', () => {
    const result = selectPressureTurn({ entries: [entry(0, 1000), entry(2, 1020)], now: NOW })
    expect(result).not.toBeNull()
  })

  it('Given a move smaller than the threshold, should stay silent', () => {
    const result = selectPressureTurn({ entries: [entry(0, 1013), entry(1, 1010)], now: NOW })
    expect(result).toBeNull()
  })

  it('Given entries whose pressure is null, should skip them and compare the next pair that has it', () => {
    const result = selectPressureTurn({
      entries: [entry(0, null), entry(1, 1000), entry(2, 1020)],
      now: NOW,
    })
    expect(result?.direction).toBe('falling')
  })

  it('Given an unreadable capture time, should stay silent rather than compute a gap', () => {
    const result = selectPressureTurn({
      entries: [{ capturedAt: 'not a date', pressureHpa: 1000 }, entry(1, 1020)],
      now: NOW,
    })
    expect(result).toBeNull()
  })
})

describe('[selectPressureTurn] direction', () => {
  it('Given pressure has dropped by at least the threshold, should resolve falling', () => {
    const result = selectPressureTurn({ entries: [entry(0, 1000), entry(1, 1010)], now: NOW })
    expect(result?.direction).toBe('falling')
    expect(result?.key.startsWith('notice.pressure.falling.')).toBe(true)
  })

  it('Given pressure has risen by at least the threshold, should resolve rising', () => {
    const result = selectPressureTurn({ entries: [entry(0, 1020), entry(1, 1010)], now: NOW })
    expect(result?.direction).toBe('rising')
    expect(result?.key.startsWith('notice.pressure.rising.')).toBe(true)
  })

  it('Given the latest entry is the older one chronologically out of insertion order, should still compare by capturedAt', () => {
    const result = selectPressureTurn({ entries: [entry(1, 1010), entry(0, 1000)], now: NOW })
    expect(result?.direction).toBe('falling')
  })
})

describe("[selectPressureTurn] the latest entry's own recency", () => {
  it('Given a fresh latest entry within the recency ceiling, should still speak', () => {
    const result = selectPressureTurn({ entries: [entry(1, 1000), entry(2, 1020)], now: NOW })
    expect(result).not.toBeNull()
  })

  it('Given a latest entry from months ago, should stay silent rather than call it "now"', () => {
    const result = selectPressureTurn({ entries: [entry(180, 1000), entry(181, 1020)], now: NOW })
    expect(result).toBeNull()
  })

  it('Given a stale latest entry even with a compliant gap to the one before it, should stay silent', () => {
    const result = selectPressureTurn({ entries: [entry(5, 1000), entry(6, 1020)], now: NOW })
    expect(result).toBeNull()
  })

  it('Given a latest entry dated in the future relative to now, should stay silent rather than compute a negative age', () => {
    const result = selectPressureTurn({ entries: [entry(-1, 1000), entry(0, 1020)], now: NOW })
    expect(result).toBeNull()
  })
})
