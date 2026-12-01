import { describe, expect, it } from 'vitest'
import { analyze } from './analyze'
import type { AwarenessEvent, SignalSpec } from './types'

const DAY = 86_400_000
const asOf = '2026-10-17T12:00:00.000Z'
const asOfMs = Date.parse(asOf)
const heavy: readonly (readonly [number, number])[] = [[0.5, 3], [2, 3], [4, 4], [6, 3], [8, 3], [10, 3], [12, 4], [15, 1], [17, 1], [19, 2], [21, 1], [23, 0], [25, 1], [27, 1]]
const events = (kind: string): AwarenessEvent[] =>
  heavy.map(([age, value], index) => ({ id: `${kind}${index}`, at: new Date(asOfMs - age * DAY).toISOString(), kind, measures: { w: value } }))
const specFor = (key: string, eventKind: string): SignalSpec => ({ key, eventKind, measure: 'w', scale: { kind: 'ordinal', min: 0, max: 4 }, meaningfulDelta: 1 })

describe('[analyze]', () => {
  it('Given two qualifying signals and one that does not, should return two observations sorted by id', () => {
    const all = [...events('b'), ...events('a')]
    const result = analyze({ events: all, signals: [specFor('z.sig', 'b'), specFor('a.sig', 'a'), specFor('none', 'missing')], asOf })
    expect(result.observations.map((o) => o.signal)).toEqual(['a.sig', 'z.sig'])
  })

  it('Given an invalid asOf, should return an empty array', () => {
    expect(analyze({ events: events('a'), signals: [specFor('s', 'a')], asOf: 'garbage' }).observations).toEqual([])
  })

  it('Given custom windows, should pass them through', () => {
    const result = analyze({ events: events('a'), signals: [specFor('s', 'a')], asOf, windows: { recentDays: 14, baselineDays: 5 } })
    expect(result.observations).toEqual([])
  })
})
