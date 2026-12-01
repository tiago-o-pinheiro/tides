import { describe, expect, it } from 'vitest'
import type { AwarenessEvent } from '@tides/awareness-engine'
import { observeAwareness, type TimedFamily } from './observe-awareness'

const events: AwarenessEvent[] = Array.from({ length: 50 }, (_, index) => {
  const day = new Date(Date.UTC(2026, 7, 29 + index)).toISOString().slice(0, 10)
  const moodWeight = index < 36 ? index % 2 : 3 + (index % 2)
  return {
    id: `e${index}`,
    at: `${day}T08:00:00.000Z`,
    kind: 'check-in',
    localDay: day,
    measures: { moodWeight },
    labels: { 'mood.word': [String(moodWeight)], 'memory.theme': index % 3 === 0 ? ['work'] : [] },
  }
})

const AS_OF = '2026-10-17T20:00:00.000Z'

describe('[observeAwareness]', () => {
  it('Given associations are not included, should evaluate only the shift families', () => {
    const { evaluatedKinds, observations } = observeAwareness({ events, asOf: AS_OF, seed: 's', includeAssociations: false })

    expect(evaluatedKinds).toEqual(['shift', 'label-shift'])
    expect(observations.some((observation) => observation.type === 'association')).toBe(false)
  })

  it('Given associations are included, should evaluate their kind as well', () => {
    expect(observeAwareness({ events, asOf: AS_OF, seed: 's', includeAssociations: true }).evaluatedKinds).toEqual([
      'shift',
      'label-shift',
      'association',
    ])
  })

  it('Given a month that turned heavier, should observe a mood.weight shift', () => {
    const { observations } = observeAwareness({ events, asOf: AS_OF, seed: 's', includeAssociations: false })

    expect(observations.some((observation) => observation.type === 'shift' && observation.signal === 'mood.weight')).toBe(true)
  })

  it('Given the same input and seed, should be deterministic', () => {
    const run = () => observeAwareness({ events, asOf: AS_OF, seed: 'awareness:u', includeAssociations: true })
    expect(run()).toEqual(run())
  })

  it('Given a timing hook, should call it once per family that ran and return the same result', () => {
    const families: string[] = []
    const timed: TimedFamily = (family, run) => {
      families.push(family)
      return run()
    }
    const timedResult = observeAwareness({ events, asOf: AS_OF, seed: 's', includeAssociations: true, timed })
    const plainResult = observeAwareness({ events, asOf: AS_OF, seed: 's', includeAssociations: true })

    expect(families).toEqual(['shift', 'label-shift', 'association'])
    expect(timedResult).toEqual(plainResult)
  })

  it('Given associations are skipped, should not time the association family', () => {
    const families: string[] = []
    const timed: TimedFamily = (family, run) => {
      families.push(family)
      return run()
    }
    observeAwareness({ events, asOf: AS_OF, seed: 's', includeAssociations: false, timed })

    expect(families).toEqual(['shift', 'label-shift'])
  })
})
