import { describe, it, expect } from 'vitest'
import { getSignWindow } from './get-sign-window'
import { getTransitSnapshot } from './get-transit-snapshot'

const HOURS = 60 * 60 * 1000
const DAYS = 24 * HOURS

const ANCHOR = new Date('2026-05-15T12:00:00Z')

const expectBetween = (
  iso: string | null,
  lower: Date,
  upper: Date,
): void => {
  expect(iso).not.toBeNull()
  const t = new Date(iso!).getTime()
  expect(t).toBeGreaterThanOrEqual(lower.getTime())
  expect(t).toBeLessThanOrEqual(upper.getTime())
}

describe('[getSignWindow] sun', () => {
  it('Given a mid-Taurus anchor, should return Aries→Taurus ingress around Apr 20 and Taurus→Gemini egress around May 21', () => {
    const snap = getTransitSnapshot(ANCHOR)
    expect(snap?.positions.sun?.sign).toBe('Taurus')

    const { windowStart, windowEnd } = getSignWindow('sun', ANCHOR)

    expectBetween(
      windowStart,
      new Date('2026-04-19T00:00:00Z'),
      new Date('2026-04-21T12:00:00Z'),
    )
    expectBetween(
      windowEnd,
      new Date('2026-05-20T00:00:00Z'),
      new Date('2026-05-22T12:00:00Z'),
    )
  })

  it('Given a sun window, should bracket the anchor (start before, end after)', () => {
    const { windowStart, windowEnd } = getSignWindow('sun', ANCHOR)
    expect(windowStart).not.toBeNull()
    expect(windowEnd).not.toBeNull()
    expect(new Date(windowStart!).getTime()).toBeLessThan(ANCHOR.getTime())
    expect(new Date(windowEnd!).getTime()).toBeGreaterThan(ANCHOR.getTime())
  })
})

describe('[getSignWindow] moon', () => {
  it('Given any anchor, should return a window that spans ~2-3 days', () => {
    const { windowStart, windowEnd } = getSignWindow('moon', ANCHOR)
    expect(windowStart).not.toBeNull()
    expect(windowEnd).not.toBeNull()
    const start = new Date(windowStart!).getTime()
    const end = new Date(windowEnd!).getTime()
    const spanDays = (end - start) / DAYS
    expect(spanDays).toBeGreaterThan(1.5)
    expect(spanDays).toBeLessThan(3.5)
  })

  it('Given a moon window, should bracket the anchor', () => {
    const { windowStart, windowEnd } = getSignWindow('moon', ANCHOR)
    expect(new Date(windowStart!).getTime()).toBeLessThan(ANCHOR.getTime())
    expect(new Date(windowEnd!).getTime()).toBeGreaterThan(ANCHOR.getTime())
  })
})

describe('[getSignWindow] mercury', () => {
  it('Given a mid-sign anchor, should return a window roughly ±2 weeks wide', () => {
    const { windowStart, windowEnd } = getSignWindow('mercury', ANCHOR)
    expect(windowStart).not.toBeNull()
    expect(windowEnd).not.toBeNull()
    const span =
      new Date(windowEnd!).getTime() - new Date(windowStart!).getTime()
    expect(span).toBeGreaterThan(5 * DAYS)
    expect(span).toBeLessThan(70 * DAYS)
  })
})

describe('[getSignWindow] retrograde edge', () => {
  it('Given a Mercury-retrograde-window anchor, should return non-null endpoints (does not crash)', () => {
    const rxAnchor = new Date('2025-03-28T12:00:00Z')
    const { windowStart, windowEnd } = getSignWindow('mercury', rxAnchor)
    expect(windowStart).not.toBeNull()
    expect(windowEnd).not.toBeNull()
  })
})

describe('[getSignWindow] failure modes', () => {
  it('Given an unknown planet key, should return both nulls', () => {
    const { windowStart, windowEnd } = getSignWindow(
      'pluto' as unknown as 'sun',
      ANCHOR,
    )
    expect(windowStart).toBeNull()
    expect(windowEnd).toBeNull()
  })
})
