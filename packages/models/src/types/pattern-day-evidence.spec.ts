import { Value } from '@sinclair/typebox/value'
import { describe, expect, it } from 'vitest'
import { EcoInsightContext, encodeEcoInsightContext, type PatternDayEvidence } from './insight-item'

const evidence: PatternDayEvidence = {
  version: 1, from: '2026-01-01', to: '2026-06-29',
  groups: [
    { conditionKey: 'clear', days: [{ localDayKey: '2026-01-01', moodSlot: 0 }] },
    { conditionKey: 'rain', days: [{ localDayKey: '2026-01-02', moodSlot: null }] },
  ],
}
const legacy = {
  templateId: 'pattern-weather-kind', eventKey: 'weather-kind:higher:same-day:rain',
  transitPlanet: 'mars', planet: 'moon', sign: 'aries', aspectType: 'square', phase: 'applying',
  windowStart: '2026-01-01', windowEnd: '2026-01-02', exactAt: '2026-01-01',
  natalTarget: { kind: 'planet', key: 'moon' }, variable: 'weather-kind',
  direction: 'higher', lagFrame: 'same-day', manifestVersion: 1, separation: 0.5,
  isEclipse: false, exactInDays: 2, tier: 'half',
}

describe('[pattern evidence encoding]', () => {
  it('round-trips evidence while preserving every shipped Eco field and stored variable mapping', () => {
    const { variable, ...rest } = legacy
    const encoded = encodeEcoInsightContext({ ...legacy, dayEvidence: evidence })!
    expect(encoded).toEqual({ ...rest, patternVariable: variable, dayEvidence: evidence })
    expect(Value.Decode(EcoInsightContext, Value.Encode(EcoInsightContext, encoded))).toEqual(encoded)
    expect(encodeEcoInsightContext(legacy)).toEqual({ ...rest, patternVariable: variable })
  })

  it('retains exactly 180 sampled days and drops evidence above that combined cap', () => {
    const days = Array.from({ length: 180 }, (_, index) => ({
      localDayKey: new Date(Date.UTC(2026, 0, 1 + index)).toISOString().slice(0, 10), moodSlot: 4,
    }))
    const bounded = { ...evidence, groups: [{ conditionKey: 'a', days: days.slice(0, 90) }, { conditionKey: 'b', days: days.slice(90) }] }
    expect(encodeEcoInsightContext({ ...legacy, dayEvidence: bounded })?.dayEvidence).toEqual(bounded)
    bounded.groups[1]!.days.push({ localDayKey: '2026-06-30', moodSlot: 4 })
    expect(encodeEcoInsightContext({ ...legacy, dayEvidence: { ...bounded, to: '2026-06-30' } })?.dayEvidence).toBeUndefined()
  })

  it.each([
    null,
    { ...evidence, version: 2 },
    { ...evidence, from: '2026-07-01' },
    { ...evidence, from: '2026-02-30' },
    { ...evidence, groups: [evidence.groups[0]] },
    { ...evidence, groups: [evidence.groups[0], evidence.groups[0]] },
    { ...evidence, groups: [evidence.groups[0], { conditionKey: 'b', days: evidence.groups[0]!.days }] },
    { ...evidence, groups: [evidence.groups[0], { conditionKey: 'b', days: [{ localDayKey: '2026-01-02', moodSlot: 5 }] }] },
  ])('omits malformed evidence without losing legacy prose context (%j)', (dayEvidence) => {
    expect(encodeEcoInsightContext({ ...legacy, dayEvidence })).toEqual(encodeEcoInsightContext(legacy))
  })

  it('does not leak unknown audit fields nested inside evidence', () => {
    const extra = { ...evidence, score: 99, groups: evidence.groups.map((group) => ({ ...group, count: 99 })) }
    expect(encodeEcoInsightContext({ ...legacy, dayEvidence: extra })?.dayEvidence).toEqual(evidence)
  })
})
