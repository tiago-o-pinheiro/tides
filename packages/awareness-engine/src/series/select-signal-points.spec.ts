import { describe, expect, it } from 'vitest'
import type { AwarenessEvent, SignalSpec } from '../types'
import { selectSignalPoints } from './select-signal-points'

const DAY = 86_400_000
const asOfMs = Date.parse('2026-10-17T12:00:00.000Z')
const signal: SignalSpec = { key: 's', eventKind: 'k', measure: 'm', scale: { kind: 'ordinal', min: 0, max: 4 }, meaningfulDelta: 1 }
const make = (id: string, age: number, value: number, kind = 'k'): AwarenessEvent => ({
  id,
  at: new Date(asOfMs - age * DAY).toISOString(),
  kind,
  measures: { m: value },
})

describe('[selectSignalPoints]', () => {
  it('Given mixed events, should keep only valid ones for the signal', () => {
    const events = [
      make('ok', 1, 2),
      make('other', 1, 2, 'x'),
      make('future', -1, 2),
      make('old', 30, 2),
      make('high', 2, 5),
      make('frac', 2, 1.5),
      make('nan', 2, Number.NaN),
      { id: 'bad-date', at: 'nope', kind: 'k', measures: { m: 1 } },
      { id: 'missing', at: new Date(asOfMs - DAY).toISOString(), kind: 'k', measures: {} },
    ]
    expect(selectSignalPoints(events, signal, asOfMs, 30).map((p) => p.id)).toEqual(['ok'])
  })

  it('Given an interval scale, should accept fractional values', () => {
    const interval: SignalSpec = { ...signal, scale: { kind: 'interval', min: 0, max: 4 } }
    expect(selectSignalPoints([make('a', 1, 1.5)], interval, asOfMs, 30)).toHaveLength(1)
  })

  it('Given an age exactly zero, should include it; exactly the span, should exclude it', () => {
    expect(selectSignalPoints([make('now', 0, 1), make('edge', 30, 1)], signal, asOfMs, 30).map((p) => p.id)).toEqual(['now'])
  })

  it('Given duplicate ids, should keep the earliest after sorting', () => {
    const points = selectSignalPoints([make('d', 1, 3), make('d', 5, 1)], signal, asOfMs, 30)
    expect(points).toHaveLength(1)
    expect(points[0]?.value).toBe(1)
  })

  it('Given unordered events, should sort by time then id and not mutate input', () => {
    const events = [make('b', 2, 1), make('a', 2, 1), make('c', 5, 1)]
    const copy = [...events]
    expect(selectSignalPoints(events, signal, asOfMs, 30).map((p) => p.id)).toEqual(['c', 'a', 'b'])
    expect(events).toEqual(copy)
  })
})
