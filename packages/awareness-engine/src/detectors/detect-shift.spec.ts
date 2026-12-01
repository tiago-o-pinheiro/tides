import { afterEach, describe, expect, it, vi } from 'vitest'
import type { AwarenessEvent, ShiftObservation, SignalSpec } from '../types'
import { detectShift } from './detect-shift'

const DAY = 86_400_000
const asOf = '2026-10-17T12:00:00.000Z'
const asOfMs = Date.parse(asOf)

const signal: SignalSpec = { key: 'mood.weight', eventKind: 'check-in', measure: 'w', scale: { kind: 'ordinal', min: 0, max: 4 }, meaningfulDelta: 1 }
type Pair = readonly [number, number]

const build = (pairs: readonly Pair[], kind = 'check-in', measure = 'w'): AwarenessEvent[] =>
  pairs.map(([age, value], index) => ({ id: `e${index}`, at: new Date(asOfMs - age * DAY).toISOString(), kind, measures: { [measure]: value } }))

const run = (pairs: readonly Pair[], spec: SignalSpec = signal): ShiftObservation | null =>
  detectShift({ events: build(pairs, spec.eventKind, spec.measure), signal: spec, asOf })

const S1_RECENT: readonly Pair[] = [[0.5, 3], [2, 3], [4, 4], [6, 3], [8, 3], [10, 3], [12, 4]]
const S1_BASE: readonly Pair[] = [[15, 1], [17, 1], [19, 2], [21, 1], [23, 0], [25, 1], [27, 1]]
const S1: readonly Pair[] = [...S1_RECENT, ...S1_BASE]

afterEach(() => vi.useRealTimers())

describe('[detectShift]', () => {
  it('Given S1 sustained heavier, should fire higher at strong', () => {
    const result = run(S1)
    expect(result?.direction).toBe('higher')
    expect(result?.confidence.level).toBe('strong')
    expect(result?.confidence.strength).toBeCloseTo(0.88, 1)
    expect(result?.stats.meanDelta).toBeCloseTo(2.29, 2)
    expect(result?.stats.cliffsDelta).toBe(1)
  })

  it('Given S2 thin baseline, should return null', () => {
    expect(run([...S1_RECENT, [17, 1], [23, 0]])).toBeNull()
  })

  it('Given S3 latest week reverts, should return null', () => {
    expect(run([[1, 1], [3, 1], [5, 1], [8, 4], [9, 3], [10, 4], [11, 4], [12, 4], [15, 1], [17, 1], [19, 1], [21, 0], [23, 1], [25, 1]])).toBeNull()
  })

  it('Given S4 two heavy outliers, should return null on Cliffs delta', () => {
    expect(run([[1, 1], [2, 4], [3, 1], [8, 1], [10, 4], [12, 1], [15, 1], [18, 1], [21, 1], [24, 1], [27, 1]])).toBeNull()
  })

  it('Given S5 three and three, should fire at low', () => {
    const result = run([[1, 3], [2, 3], [3, 3], [20, 0], [22, 0], [24, 1]])
    expect(result?.direction).toBe('higher')
    expect(result?.confidence.level).toBe('low')
    expect(result?.confidence.strength).toBeCloseTo(0.55, 1)
  })

  it('Given S6 lighter, should fire lower at strong', () => {
    const result = run(S1.map(([age, value]): Pair => [age, 4 - value]))
    expect(result?.direction).toBe('lower')
    expect(result?.confidence.level).toBe('strong')
  })

  it('Given S7 interval domain, should fire higher at strong', () => {
    const commits: SignalSpec = { key: 'commits', eventKind: 'workday', measure: 'commits', scale: { kind: 'interval', min: 0, max: 1000 }, meaningfulDelta: 3 }
    const result = run(
      [[0.5, 9], [1.5, 11], [3, 10], [5, 12], [8, 10], [10, 9], [12, 11], [15, 3], [17, 4], [19, 2], [21, 5], [23, 3], [25, 4]],
      commits,
    )
    expect(result?.direction).toBe('higher')
    expect(result?.confidence.level).toBe('strong')
  })

  it('Given nothing in the latest week, should return null', () => {
    expect(run(S1.map(([age, value]): Pair => (age < 7 ? [age + 7, value] : [age, value])).filter(([age]) => age < 30))).toBeNull()
  })

  it('Given an early week that disagrees, should return null', () => {
    expect(run([[1, 3], [2, 3], [3, 3], [8, 0], [9, 0], [10, 0], [15, 1], [17, 1], [19, 1], [21, 1]])).toBeNull()
  })

  it('Given only the late half populated, should cap at moderate', () => {
    const result = run([[0.5, 4], [1, 4], [2, 4], [3, 4], [4, 4], [15, 1], [17, 0], [19, 1], [21, 0], [23, 1], [25, 0], [27, 1]])
    expect(result).not.toBeNull()
    expect(result?.confidence.level).toBe('moderate')
  })

  it('Given a 4-vs-4 subsample of S1, should have lower strength than S1', () => {
    const subsample = run([[0.5, 3], [4, 4], [8, 3], [12, 4], [15, 1], [19, 2], [23, 0], [27, 1]])
    expect(subsample).not.toBeNull()
    expect(subsample!.confidence.strength).toBeLessThan(run(S1)!.confidence.strength)
  })

  it('Given S1, should list exactly the in-window ids with roles, recent first', () => {
    const extra: Pair[] = [[31, 0], [-2, 4]]
    const result = run([...S1, ...extra])
    expect(result?.evidence).toEqual(
      [6, 5, 4, 3, 2, 1, 0, 13, 12, 11, 10, 9, 8, 7].map((index) => ({ kind: 'event', id: `e${index}`, role: index < 7 ? 'recent' : 'baseline' })),
    )
  })

  it('Given an event exactly 14 days old, should count as baseline', () => {
    const result = run([...S1, [14, 1]])
    expect(result?.evidence.find((ref) => ref.id === 'e14')?.role).toBe('baseline')
    expect(result?.stats.nBaseline).toBe(8)
  })

  it('Given an event exactly 30 days old, should exclude it', () => {
    expect(run([...S1, [30, 1]])?.stats.nBaseline).toBe(7)
  })

  it('Given events after asOf, should ignore them', () => {
    expect(run([...S1, [-1, 0], [-3, 0]])).toEqual(run(S1))
  })

  it('Given other kinds, out-of-scale, NaN or non-integer values, should ignore them', () => {
    const noise = [
      ...build([[1, 0]], 'other-kind'),
      { id: 'n1', at: new Date(asOfMs - DAY).toISOString(), kind: 'check-in', measures: { w: 9 } },
      { id: 'n2', at: new Date(asOfMs - DAY).toISOString(), kind: 'check-in', measures: { w: Number.NaN } },
      { id: 'n3', at: new Date(asOfMs - DAY).toISOString(), kind: 'check-in', measures: { w: 1.5 } },
    ]
    const result = detectShift({ events: [...build(S1), ...noise], signal, asOf })
    expect(result?.evidence).toHaveLength(14)
  })

  it('Given the same input shuffled, should return a deep-equal result', () => {
    const events = build(S1)
    const shuffled = [...events].reverse().sort((a, b) => (a.id.length % 3) - (b.id.length % 3))
    expect(detectShift({ events: shuffled, signal, asOf })).toEqual(detectShift({ events, signal, asOf }))
  })

  it('Given deep-frozen input, should not throw and not mutate', () => {
    const events = build(S1)
    const frozen = events.map((event) => Object.freeze({ ...event, measures: Object.freeze({ ...event.measures }) }))
    Object.freeze(frozen)
    const before = JSON.stringify(frozen)
    expect(() => detectShift({ events: frozen, signal: Object.freeze({ ...signal }), asOf })).not.toThrow()
    expect(JSON.stringify(frozen)).toBe(before)
  })

  it('Given the system clock set years ahead, should leave the result unchanged', () => {
    const baseline = run(S1)
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2035-01-01T00:00:00.000Z'))
    expect(run(S1)).toEqual(baseline)
  })

  it('Given an invalid asOf or a non-positive window, should return null', () => {
    const events = build(S1)
    expect(detectShift({ events, signal, asOf: 'nope' })).toBeNull()
    expect(detectShift({ events, signal, asOf, windows: { recentDays: 0, baselineDays: 16 } })).toBeNull()
    expect(detectShift({ events, signal, asOf, windows: { recentDays: 14, baselineDays: -1 } })).toBeNull()
    expect(detectShift({ events, signal, asOf, windows: { recentDays: Number.NaN, baselineDays: 16 } })).toBeNull()
  })

  it('Given the output period, should span the windows ending at asOf', () => {
    const result = run(S1)
    expect(result?.period.recent).toEqual({ after: new Date(asOfMs - 14 * DAY).toISOString(), through: asOf })
    expect(result?.period.baseline).toEqual({ after: new Date(asOfMs - 30 * DAY).toISOString(), through: result?.period.recent.after })
    expect(result?.id).toBe(`shift:mood.weight:higher:${result?.period.recent.after}/${asOf}`)
  })
})
