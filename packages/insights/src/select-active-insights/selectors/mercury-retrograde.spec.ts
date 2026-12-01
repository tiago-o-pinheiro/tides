import { describe, expect, it } from 'vitest'
import { buildInput } from '../test-fixtures'
import { selectMercuryRetrograde } from './mercury-retrograde'

describe('[selectMercuryRetrograde]', () => {
  it('Given mercuryStation=stationing-rx, should fire one row at priority 5', () => {
    const input = buildInput({
      sky: {},
      mercuryStation: 'stationing-rx',
    })
    const out = selectMercuryRetrograde(input)
    expect(out).toHaveLength(1)
    const row = out[0]!
    expect(row.templateId).toBe('mercury-retrograde-stationing-rx')
    expect(row.priority).toBe(5)
    expect(row.phase).toBe('stationing-rx')
    expect(row.copy.body.length).toBeGreaterThan(0)
  })

  it('Given mercuryStation=mid-rx, should fire one row at priority 3', () => {
    const input = buildInput({
      sky: {},
      mercuryStation: 'mid-rx',
    })
    const out = selectMercuryRetrograde(input)
    expect(out[0]!.priority).toBe(3)
  })

  it('Given mercuryStation=pre-shadow, should fire one row at priority 2', () => {
    const input = buildInput({
      sky: {},
      mercuryStation: 'pre-shadow',
    })
    const out = selectMercuryRetrograde(input)
    expect(out[0]!.priority).toBe(2)
  })

  it('Given mercuryStation=stationing-direct, should fire one row at priority 5', () => {
    const input = buildInput({
      sky: {},
      mercuryStation: 'stationing-direct',
    })
    const out = selectMercuryRetrograde(input)
    expect(out[0]!.priority).toBe(5)
  })

  it('Given mercuryStation=null, should return []', () => {
    const input = buildInput({
      sky: {},
      mercuryStation: null,
    })
    const out = selectMercuryRetrograde(input)
    expect(out).toEqual([])
  })

  it('Given mercuryStation undefined, should return []', () => {
    const input = buildInput({ sky: {}, chart: null })
    const out = selectMercuryRetrograde(input)
    expect(out).toEqual([])
  })

  it('Given the same station within 14 days of a recent surface, the resolver filters by cooldown (selector still emits)', () => {
    const input = buildInput({
      sky: {},
      mercuryStation: 'mid-rx',
      recentSurfaces: [
        {
          eventKey: 'mercury-retrograde-mid-rx@2026-1',
          templateId: 'mercury-retrograde-mid-rx',
          phase: 'mid-rx',
          at: new Date('2026-04-10T12:00:00Z'),
        },
      ],
    })
    const out = selectMercuryRetrograde(input)
    expect(out).toHaveLength(1)
  })

  it('Given a historical incomplete chart, should fail closed', () => {
    const input = buildInput({
      sky: {},
      chart: {
        positions: {
          sun: { sign: 'Aries', degreeInSign: 0, house: null, uncertain: true },
          moon: { sign: 'Aries', degreeInSign: 0, house: null, uncertain: true },
          mercury: { sign: 'Aries', degreeInSign: 0, house: null, uncertain: true },
          venus: { sign: 'Aries', degreeInSign: 0, house: null, uncertain: true },
          mars: { sign: 'Aries', degreeInSign: 0, house: null, uncertain: true },
          jupiter: { sign: 'Aries', degreeInSign: 0, house: null, uncertain: true },
          saturn: { sign: 'Aries', degreeInSign: 0, house: null, uncertain: true },
          uranus: { sign: 'Aries', degreeInSign: 0, house: null, uncertain: true },
          neptune: { sign: 'Aries', degreeInSign: 0, house: null, uncertain: true },
          pluto: { sign: 'Aries', degreeInSign: 0, house: null, uncertain: true },
        },
        angles: null,
        moonPhase: null,
        housesReliable: true,
        tier: 'minimal',
        cuspUncertainBodies: [],
        chartIntegrity: 'ok',
      },
      mercuryStation: 'mid-rx',
    })
    const out = selectMercuryRetrograde(input)
    expect(out).toEqual([])
  })

  it('Given the same cycle re-occurring (same now bucket), eventKey stays stable', () => {
    const input1 = buildInput({
      sky: {},
      mercuryStation: 'mid-rx',
      now: new Date('2026-04-15T12:00:00Z'),
    })
    const input2 = buildInput({
      sky: {},
      mercuryStation: 'mid-rx',
      now: new Date('2026-04-20T12:00:00Z'),
    })
    const a = selectMercuryRetrograde(input1)[0]!
    const b = selectMercuryRetrograde(input2)[0]!
    expect(a.eventKey).toBe(b.eventKey)
  })

  it('Given different cycles (different month buckets), eventKey changes', () => {
    const input1 = buildInput({
      sky: {},
      mercuryStation: 'mid-rx',
      now: new Date('2026-04-15T12:00:00Z'),
    })
    const input2 = buildInput({
      sky: {},
      mercuryStation: 'mid-rx',
      now: new Date('2026-09-15T12:00:00Z'),
    })
    const a = selectMercuryRetrograde(input1)[0]!
    const b = selectMercuryRetrograde(input2)[0]!
    expect(a.eventKey).not.toBe(b.eventKey)
  })

  it('Given any mercury-rx row, should expose null windowStart/windowEnd/exactAt (station instants not plumbed at v1)', () => {
    const input = buildInput({
      sky: {},
      mercuryStation: 'mid-rx',
    })
    const ctx = selectMercuryRetrograde(input)[0]!.contextJson as {
      windowStart: string | null
      windowEnd: string | null
      exactAt: string | null
    }
    expect(ctx.windowStart).toBeNull()
    expect(ctx.windowEnd).toBeNull()
    expect(ctx.exactAt).toBeNull()
  })

  it("Given Mercury at a known sign, should store the catalog sign in contextJson", () => {
    const input = buildInput({
      sky: { mercury: { sign: 'Gemini', degree: 12 } },
      mercuryStation: 'mid-rx',
    })
    const ctx = selectMercuryRetrograde(input)[0]!.contextJson as {
      sign: string | null
    }
    expect(ctx.sign).toBe('gemini')
  })

  it('Given an unrecognized Mercury sign, should degrade to sign=null', () => {
    const input = buildInput({
      sky: {},
      mercuryStation: 'mid-rx',
    })
    input.sky.positions.mercury = {
      sign: 'Ophiuchus',
      degree: 0,
    } as (typeof input.sky.positions)['mercury']
    const ctx = selectMercuryRetrograde(input)[0]!.contextJson as {
      sign: string | null
    }
    expect(ctx.sign).toBeNull()
  })

  it('Given a cycle anchor, eventKey is keyed off the station instant quantized to its 3-day bucket (not the month bucket)', () => {
    const anchor = new Date('2026-02-25T09:00:00Z')
    const input = buildInput({
      sky: {},
      mercuryStation: 'stationing-rx',
      mercuryCycleAnchor: anchor,
    })
    const out = selectMercuryRetrograde(input)[0]!
    expect(out.eventKey).toBe('mercury-retrograde-stationing-rx@2026-02-24')
  })

  it('Given two anchors for the SAME station that straddle a UTC midnight (sub-bucket wobble), eventKey stays stable', () => {
    const beforeMidnight = buildInput({
      sky: {},
      mercuryStation: 'stationing-rx',
      mercuryCycleAnchor: new Date('2026-06-30T23:30:00Z'),
    })
    const afterMidnight = buildInput({
      sky: {},
      mercuryStation: 'stationing-rx',
      mercuryCycleAnchor: new Date('2026-07-01T00:20:00Z'),
    })
    const a = selectMercuryRetrograde(beforeMidnight)[0]!
    const b = selectMercuryRetrograde(afterMidnight)[0]!
    expect(a.eventKey).toBe(b.eventKey)
  })

  it('Given a full ±0.5d wobble pair straddling a UTC midnight, eventKey stays stable', () => {
    const lo = buildInput({
      sky: {},
      mercuryStation: 'stationing-direct',
      mercuryCycleAnchor: new Date('2026-06-30T12:00:00Z'),
    })
    const hi = buildInput({
      sky: {},
      mercuryStation: 'stationing-direct',
      mercuryCycleAnchor: new Date('2026-07-01T11:59:00Z'),
    })
    const a = selectMercuryRetrograde(lo)[0]!
    const b = selectMercuryRetrograde(hi)[0]!
    expect(a.eventKey).toBe(b.eventKey)
  })

  it('Given two anchors from genuinely different cycles (~117 days apart), eventKey still differs', () => {
    const cycleOne = buildInput({
      sky: {},
      mercuryStation: 'stationing-rx',
      mercuryCycleAnchor: new Date('2026-04-15T12:00:00Z'),
    })
    const cycleTwo = buildInput({
      sky: {},
      mercuryStation: 'stationing-rx',
      mercuryCycleAnchor: new Date('2026-08-10T12:00:00Z'),
    })
    const a = selectMercuryRetrograde(cycleOne)[0]!
    const b = selectMercuryRetrograde(cycleTwo)[0]!
    expect(a.eventKey).not.toBe(b.eventKey)
  })

  it('Given the same cycle anchor across two requests near a month boundary, eventKey stays stable across phases', () => {
    const anchor = new Date('2026-02-25T09:00:00Z')
    const preShadow = buildInput({
      sky: {},
      mercuryStation: 'pre-shadow',
      mercuryCycleAnchor: anchor,
      now: new Date('2026-02-17T12:00:00Z'),
    })
    const postShadow = buildInput({
      sky: {},
      mercuryStation: 'post-shadow',
      mercuryCycleAnchor: anchor,
      now: new Date('2026-03-26T12:00:00Z'),
    })
    const a = selectMercuryRetrograde(preShadow)[0]!
    const b = selectMercuryRetrograde(postShadow)[0]!
    expect(a.eventKey.endsWith('@2026-02-24')).toBe(true)
    expect(b.eventKey.endsWith('@2026-02-24')).toBe(true)
  })
})
