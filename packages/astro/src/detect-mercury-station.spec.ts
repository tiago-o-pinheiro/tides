import { describe, expect, it } from 'vitest'
import {
  detectMercuryCycle,
  detectMercuryStation,
} from './detect-mercury-station'

describe('[detectMercuryStation]', () => {
  it('Given a date deep inside a known Rx period (mid-March 2026), should return mid-rx', () => {
    const midMarch = new Date('2026-03-08T12:00:00Z')
    const out = detectMercuryStation(midMarch)
    expect(out).toBe('mid-rx')
  })

  it('Given a date near a station-retrograde instant (late Feb 2026), should return stationing-rx', () => {
    const stationRx = new Date('2026-02-25T12:00:00Z')
    const out = detectMercuryStation(stationRx)
    expect(out).toBe('stationing-rx')
  })

  it('Given a date near a station-direct instant (mid-March 2026), should return stationing-direct', () => {
    const stationDirect = new Date('2026-03-19T12:00:00Z')
    const out = detectMercuryStation(stationDirect)
    expect(out).toBe('stationing-direct')
  })

  it('Given a date in the post-shadow band a few days after stationing direct, should return post-shadow', () => {
    const postShadow = new Date('2026-03-26T12:00:00Z')
    const out = detectMercuryStation(postShadow)
    expect(out).toBe('post-shadow')
  })

  it('Given a date late in the post-shadow band (~12 days after stationing direct), should still return post-shadow', () => {
    const lateBand = new Date('2026-03-31T12:00:00Z')
    const out = detectMercuryStation(lateBand)
    expect(out).toBe('post-shadow')
  })

  it('Given a date ~8 days before stationing-rx, should return pre-shadow', () => {
    const preShadow = new Date('2026-02-17T12:00:00Z')
    const out = detectMercuryStation(preShadow)
    expect(out).toBe('pre-shadow')
  })

  it('Given a date ~12 days before stationing-rx, should return null (outside the narrowed pre-shadow window)', () => {
    const earlyOfShadow = new Date('2026-02-13T12:00:00Z')
    const out = detectMercuryStation(earlyOfShadow)
    expect(out).toBeNull()
  })

  it('Given a date well outside any Rx window (mid-May 2026, ~2 months past the last station), should return null', () => {
    const quiet = new Date('2026-05-15T12:00:00Z')
    const out = detectMercuryStation(quiet)
    expect(out).toBeNull()
  })

  it('Given the same date, should return a deterministic station (sky-only event)', () => {
    const date = new Date('2026-03-08T12:00:00Z')
    const first = detectMercuryStation(date)
    const second = detectMercuryStation(date)
    expect(first).toBe(second)
  })
})

describe('[detectMercuryCycle]', () => {
  it('Given two rx-half anchors inside one cycle, the cycleAnchor (station-rx) is stable across the window', () => {
    const preShadow = detectMercuryCycle(new Date('2026-02-17T12:00:00Z'))
    const midRx = detectMercuryCycle(new Date('2026-03-08T12:00:00Z'))
    expect(preShadow?.phase).toBe('pre-shadow')
    expect(midRx?.phase).toBe('mid-rx')
    expect(preShadow?.cycleAnchor).not.toBeNull()
    expect(midRx?.cycleAnchor).not.toBeNull()
    expect(preShadow?.cycleAnchor?.toISOString().slice(0, 10)).toBe(
      midRx?.cycleAnchor?.toISOString().slice(0, 10),
    )
  })

  it('Given a direct-half anchor, the cycleAnchor is the cycle station-direct (in-sweep)', () => {
    const out = detectMercuryCycle(new Date('2026-03-19T12:00:00Z'))
    expect(out?.phase).toBe('stationing-direct')
    expect(out?.cycleAnchor).not.toBeNull()
    const diffDays = Math.abs(
      (out!.cycleAnchor!.getTime() - new Date('2026-03-19T12:00:00Z').getTime()) /
        (24 * 60 * 60 * 1000),
    )
    expect(diffDays).toBeLessThanOrEqual(2.5)
  })

  it('Given two different cycles, the cycleAnchors differ', () => {
    const feb = detectMercuryCycle(new Date('2026-03-08T12:00:00Z'))
    const jul = detectMercuryCycle(new Date('2026-07-10T12:00:00Z'))
    expect(feb?.cycleAnchor).not.toBeNull()
    expect(jul?.cycleAnchor).not.toBeNull()
    expect(feb?.cycleAnchor?.toISOString().slice(0, 10)).not.toBe(
      jul?.cycleAnchor?.toISOString().slice(0, 10),
    )
  })

  it('Given a quiet stretch outside any Rx window, should return null', () => {
    const out = detectMercuryCycle(new Date('2026-05-15T12:00:00Z'))
    expect(out).toBeNull()
  })
})
