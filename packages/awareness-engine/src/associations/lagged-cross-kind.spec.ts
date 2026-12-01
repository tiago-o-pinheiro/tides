import { describe, expect, it } from 'vitest'
import { dreamEvent } from '../events/event-kinds'
import { dayKeyToEpochDay, epochDayToDayKey } from '../local-day'
import { selectSignalPoints } from '../series/select-signal-points'
import { createSeededRng, type SeededRng } from '../stats/seeded-rng'
import type { AwarenessEvent, SignalSpec } from '../types'
import { detectAssociations } from './detect-associations'
import type { AssociationRow } from './types'

const START = dayKeyToEpochDay('2025-01-01')
const DAY_COUNT = 120
const AS_OF = '2025-06-01T00:00:00.000Z'
const AS_OF_MS = Date.parse(AS_OF)

const DREAM_INTENSITY: SignalSpec = {
  key: 'dream-intensity',
  eventKind: 'dream',
  measure: 'intensity',
  scale: { kind: 'interval', min: -10, max: 10 },
  meaningfulDelta: 1,
}
const MOOD: SignalSpec = {
  key: 'mood',
  eventKind: 'checkin',
  measure: 'mood',
  scale: { kind: 'interval', min: -10, max: 20 },
  meaningfulDelta: 1,
}

const gaussian = (rng: SeededRng): number => {
  let u = 0
  while (u === 0) u = rng.next()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng.next())
}

const dayKey = (index: number): string => epochDayToDayKey(START + index)

const buildEvents = (name: string, moodOf: (previousDream: number, rng: SeededRng) => number): AwarenessEvent[] => {
  const rng = createSeededRng(name)
  const events: AwarenessEvent[] = []
  let previousDream = 0
  for (let index = 0; index < DAY_COUNT; index++) {
    const key = dayKey(index)
    events.push({
      id: `m${index}`,
      at: `${key}T20:00:00.000Z`,
      kind: 'checkin',
      measures: { mood: moodOf(previousDream, rng) },
      localDay: key,
    })
    const intensity = gaussian(rng)
    events.push(dreamEvent({ id: `d${index}`, at: `${key}T07:00:00.000Z`, localDay: key, measures: { intensity } }))
    previousDream = intensity
  }
  return events
}

const lagOneRows = (events: AwarenessEvent[]): AssociationRow[] => {
  const dreamByDay = new Map<string, number>()
  for (const point of selectSignalPoints(events, DREAM_INTENSITY, AS_OF_MS, 365)) {
    const source = events.find((event) => event.id === point.id)!
    dreamByDay.set(source.localDay!, point.value)
  }
  const rows: AssociationRow[] = []
  for (const point of selectSignalPoints(events, MOOD, AS_OF_MS, 365)) {
    const source = events.find((event) => event.id === point.id)!
    const previousDay = epochDayToDayKey(dayKeyToEpochDay(source.localDay!) - 1)
    const dream = dreamByDay.get(previousDay)
    if (dream === undefined) continue
    rows.push({ key: source.localDay!, value: dream, outcome: point.value })
  }
  return rows
}

const detect = (events: AwarenessEvent[]) =>
  detectAssociations({
    tests: [
      {
        id: 'dream-lag1-mood',
        testKind: 'spearman',
        rows: lagOneRows(events),
        minRows: 30,
        floor: 0.4,
        seasonControl: false,
        group: null,
      },
    ],
    seed: 'lagged',
    splitKey: dayKey(Math.ceil(DAY_COUNT / 2)),
    gates: { cellMinN: 8, minCells: 2, replicationMinHalfN: 10 },
  })

describe('[lagged cross-kind association]', () => {
  it('Given a dream on day d that moves the check-in on day d+1, should surface the lag-1 effect', () => {
    const observations = detect(buildEvents('planted', (previousDream, rng) => 5 + 1.5 * previousDream + 0.4 * gaussian(rng)))
    expect(observations).toHaveLength(1)
    expect(observations[0]).toMatchObject({ test: 'dream-lag1-mood', direction: 'higher' })
    expect(observations[0]!.confidence.n).toBe(DAY_COUNT - 1)
  })

  it('Given no relation between dreams and the next day, should stay silent', () => {
    expect(detect(buildEvents('null', (_previousDream, rng) => 5 + gaussian(rng)))).toEqual([])
  })
})
