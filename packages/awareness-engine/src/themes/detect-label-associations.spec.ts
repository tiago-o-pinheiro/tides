import { describe, expect, it } from 'vitest'
import { createSeededRng, type SeededRng } from '../stats/seeded-rng'
import type { AwarenessEvent, LabelSignalSpec, SignalSpec } from '../types'
import { detectLabelAssociations } from './detect-label-associations'

const DAY = 86_400_000
const ASOF = '2025-06-30T12:00:00.000Z'
const asOfMs = Date.parse(ASOF)
const labelSignal: LabelSignalSpec = { key: 'note.tag', eventKind: 'note', labelField: 'tag' }
const measureSignal: SignalSpec = {
  key: 'note.level',
  eventKind: 'note',
  measure: 'level',
  scale: { kind: 'ordinal', min: 1, max: 5 },
  meaningfulDelta: 1,
}

const gaussian = (rng: SeededRng): number => {
  let u = 0
  while (u === 0) u = rng.next()
  const v = rng.next()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

const dayCount = 150
const clamp = (value: number): number => Math.max(1, Math.min(5, Math.round(value)))

const history = (
  seedName: string,
  tagsFor: (index: number, rng: SeededRng) => readonly string[],
  levelFor: (tags: readonly string[], rng: SeededRng) => number,
): AwarenessEvent[] => {
  const rng = createSeededRng(seedName)
  return Array.from({ length: dayCount }, (_, index) => {
    const ageDays = dayCount - index - 0.5
    const tags = tagsFor(index, rng)
    return {
      id: `e${index}`,
      at: new Date(asOfMs - ageDays * DAY).toISOString(),
      kind: 'note',
      measures: { level: levelFor(tags, rng) },
      localDay: new Date(asOfMs - ageDays * DAY).toISOString().slice(0, 10),
      labels: { tag: tags },
    }
  })
}

const run = (events: readonly AwarenessEvent[], seed = 'seed', resamples = 400) =>
  detectLabelAssociations({ events, labelSignal, measureSignal, asOf: ASOF, seed, resamples })

const plantedEvents = () =>
  history(
    'planted',
    (_index, rng) => (rng.next() < 0.3 ? ['calm'] : []),
    (tags, rng) => clamp(2.5 + (tags.includes('calm') ? 1.8 : 0) + 0.6 * gaussian(rng)),
  )

describe('[detectLabelAssociations]', () => {
  it('Given a label that sits with a higher measure, should find it with its id and direction', () => {
    const observations = run(plantedEvents())
    expect(observations).toHaveLength(1)
    expect(observations[0]).toMatchObject({
      type: 'association',
      test: 'label:note.tag:calm:note.level',
      id: 'association:label:note.tag:calm:note.level:higher',
      direction: 'higher',
      testKind: 'oneway',
      focusLabel: 'with',
    })
    expect(observations[0]!.confidence).toMatchObject({ basis: 'statistical', effectKind: 'epsilonSq' })
  })

  it('Given a label that sits with a lower measure, should report the lower direction', () => {
    const events = history(
      'planted-low',
      (_index, rng) => (rng.next() < 0.3 ? ['heavy'] : []),
      (tags, rng) => clamp(3.5 - (tags.includes('heavy') ? 1.8 : 0) + 0.6 * gaussian(rng)),
    )
    expect(run(events).map((observation) => observation.direction)).toEqual(['lower'])
  })

  it('Given evidence, should list the day keys of every row used', () => {
    const events = plantedEvents()
    const [observation] = run(events)
    expect(observation!.evidence.map((ref) => ref.id)).toEqual(events.map((event) => event.localDay))
    expect(observation!.evidence.every((ref) => ref.kind === 'day' && ref.role === 'sample')).toBe(true)
    expect(observation!.confidence.n).toBe(events.length)
  })

  it('Given a label with fewer than minWith occurrences, should build no test', () => {
    const events = history(
      'thin',
      (index) => (index < 7 ? ['rare'] : []),
      (tags, rng) => clamp(2.5 + (tags.includes('rare') ? 2 : 0) + 0.4 * gaussian(rng)),
    )
    expect(run(events)).toEqual([])
  })

  it('Given events missing the label family, should not treat them as without', () => {
    const events = plantedEvents()
    const withUnknown = [
      ...events,
      ...events.slice(0, 40).map((event, index) => ({ ...event, id: `u${index}`, labels: undefined, measures: { level: 5 } })),
    ] as unknown as AwarenessEvent[]
    const stripped = withUnknown.map((event) => (event.labels === undefined ? { id: event.id, at: event.at, kind: event.kind, measures: event.measures } : event))
    expect(run(stripped)).toEqual(run(events))
  })

  it('Given the same inputs, should return identical observations', () => {
    expect(run(plantedEvents())).toStrictEqual(run(plantedEvents()))
  })

  it('Given fifteen noise labels, should stay silent in at least 95% of seeded runs', () => {
    const runs = 60
    let silentRuns = 0
    for (let seed = 0; seed < runs; seed++) {
      const labelNames = Array.from({ length: 15 }, (_, index) => `l${index}`)
      const events = history(
        `label-assoc-noise:${seed}`,
        (_index, rng) => labelNames.filter(() => rng.next() < 0.3),
        (_tags, rng) => clamp(3 + 1.1 * gaussian(rng)),
      )
      if (run(events, `run:${seed}`).length === 0) silentRuns++
    }
    expect(silentRuns / runs).toBeGreaterThanOrEqual(0.95)
    console.info(`label-association noise: silent in ${silentRuns}/${runs} runs`)
  })
})
