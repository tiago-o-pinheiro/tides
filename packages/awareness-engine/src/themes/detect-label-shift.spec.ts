import { describe, expect, it } from 'vitest'
import { createSeededRng } from '../stats/seeded-rng'
import type { AwarenessEvent, LabelSignalSpec } from '../types'
import { detectLabelShift } from './detect-label-shift'

const DAY = 86_400_000
const ASOF = '2025-06-30T12:00:00.000Z'
const asOfMs = Date.parse(ASOF)
const signal: LabelSignalSpec = { key: 'note.tag', eventKind: 'note', labelField: 'tag' }

const RECENT_AGES = Array.from({ length: 14 }, (_, index) => index + 0.5)
const BASELINE_AGES = Array.from({ length: 16 }, (_, index) => index + 14.5)

const build = (ages: readonly number[], tagsFor: (ageDays: number, index: number) => readonly string[]): AwarenessEvent[] =>
  ages.map((ageDays, index) => ({
    id: `e-${ageDays}`,
    at: new Date(asOfMs - ageDays * DAY).toISOString(),
    kind: 'note',
    measures: {},
    labels: { tag: tagsFor(ageDays, index) },
  }))

const run = (events: readonly AwarenessEvent[]) => detectLabelShift({ events, signal, asOf: ASOF })
const everything = [...RECENT_AGES, ...BASELINE_AGES]

describe('[detectLabelShift]', () => {
  it('Given a label that became common and is still present, should report more', () => {
    const events = build(everything, (age, index) => (age < 10 || (age > 20 && index % 8 === 0) ? ['x'] : []))
    const [observation] = run(events)
    expect(observation).toMatchObject({ type: 'label-shift', label: 'x', direction: 'more', signal: 'note.tag' })
    expect(observation!.id).toMatch(/^label-shift:note\.tag:x:more:/)
    expect(observation!.stats.kR).toBe(10)
    expect(observation!.stats.nR).toBe(14)
    expect(observation!.stats.q).toBeLessThanOrEqual(0.05)
    expect(observation!.evidence.filter((ref) => ref.role === 'recent')).toHaveLength(10)
    expect(observation!.confidence.basis).toBe('heuristic')
  })

  it('Given a label that vanished in the newest week, should report less', () => {
    const events = build(everything, (age) => (age >= 14 ? (Math.floor(age) % 4 === 3 ? [] : ['x']) : age >= 7 && age < 9 ? ['x'] : []))
    const observations = run(events)
    expect(observations).toHaveLength(1)
    expect(observations[0]).toMatchObject({ label: 'x', direction: 'less' })
    expect(observations[0]!.evidence.some((ref) => ref.role === 'baseline')).toBe(true)
  })

  it('Given a label that dropped but still appears in the newest week, should stay silent', () => {
    const events = build(everything, (age) => (age >= 14 ? ['x'] : age < 2 || (age >= 7 && age < 9) ? ['x'] : []))
    expect(run(events)).toEqual([])
  })

  it('Given a label only in the early half of the recent window, should not report more', () => {
    const events = build(everything, (age) => (age >= 7 && age < 14 ? ['x'] : []))
    expect(run(events)).toEqual([])
  })

  it('Given thin data, should stay silent', () => {
    const events = build([0.5, 1.5, 2.5, 3.5, 14.5, 15.5, 16.5, 17.5, 18.5], (age) => (age < 4 ? ['x'] : []))
    expect(run(events)).toEqual([])
  })

  it('Given events that lack the family, should not count them as absences', () => {
    const base = build(everything, (age) => (age < 10 ? ['x'] : []))
    const unknown: AwarenessEvent[] = BASELINE_AGES.map((age) => ({
      id: `u-${age}`,
      at: new Date(asOfMs - (age + 0.25) * DAY).toISOString(),
      kind: 'note',
      measures: {},
    }))
    expect(run([...base, ...unknown])).toEqual(run(base))
  })

  it('Given the same events in another order, should return the same observations', () => {
    const events = build(everything, (age) => (age < 10 ? ['x'] : []))
    expect(run([...events].reverse())).toEqual(run(events))
  })

  it('Given twenty random labels on noise, should stay silent in at least 95% of seeded runs', () => {
    const runs = 200
    let silentRuns = 0
    for (let seed = 0; seed < runs; seed++) {
      const rng = createSeededRng(`label-shift-noise:${seed}`)
      const labelNames = Array.from({ length: 20 }, (_, index) => `l${index}`)
      const events = build(everything, () => labelNames.filter(() => rng.next() < 0.3))
      if (run(events).length === 0) silentRuns++
    }
    expect(silentRuns / runs).toBeGreaterThanOrEqual(0.95)
    console.info(`label-shift noise: silent in ${silentRuns}/${runs} runs`)
  })
})
