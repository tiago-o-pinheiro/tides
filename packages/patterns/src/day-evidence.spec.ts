import { describe, expect, it } from 'vitest'
import { detectAssociations, epochDayToDayKey, dayKeyToEpochDay, type AssociationObservation, type AssociationTest } from '@tides/awareness-engine'
import { dayEvidenceOf } from './day-evidence'
import { detectPatterns } from './detect-patterns'
import { GATES } from './gates'
import { TEST_MANIFEST } from './manifest'
import type { PatternDay } from './types'

const start = dayKeyToEpochDay('2026-01-01')
const days: PatternDay[] = Array.from({ length: 120 }, (_, index) => ({
  localDayKey: epochDayToDayKey(start + index),
  intensity: index % 3 === 0 ? 5 : 1 + index % 2 * 0.1,
  moodSlot: index % 7 === 0 ? null : index % 5,
  weather: {
    temperatureC: null, apparentTemperatureC: null, pressureHpa: null, humidityPct: null,
    cloudCoverPct: null, windSpeedMs: null, uvIndexMax: null, precipitationMm: null,
    weatherCode: index < 3 ? 3 : index % 3 === 0 ? 61 : 0,
    isDay: null,
  },
  moonPhaseAngle: null, moonIlluminationPct: null, moonSign: null, natalMoonContact: null,
}))
const entry = TEST_MANIFEST.find((candidate) => candidate.templateId === 'pattern-weather-kind')!
const test: AssociationTest = {
  id: entry.templateId, testKind: entry.testKind,
  rows: days.map((day) => ({ key: day.localDayKey, value: entry.extract(day, null, null)!, outcome: day.intensity })),
  minRows: 30, floor: 0.09, seasonControl: true, group: 'weather',
}
const [observation] = detectAssociations({
  tests: [test], seed: 'provenance', splitKey: days[60]!.localDayKey, gates: GATES,
})

describe('[pattern day evidence]', () => {
  it('uses only the detector sample, excluding thin cells and keeping exact slots including null', () => {
    expect(observation).toBeDefined()
    const evidence = dayEvidenceOf(observation!, test, days)!
    expect(evidence.groups.map((group) => group.conditionKey)).toEqual(['clear', 'rain'])
    const members = evidence.groups.flatMap((group) => group.days).sort((a, b) => a.localDayKey.localeCompare(b.localDayKey))
    expect(members).toEqual(days.slice(3).map(({ localDayKey, moodSlot }) => ({ localDayKey, moodSlot })))
    expect(members.map((day) => day.localDayKey)).toEqual(observation!.evidence.map((ref) => ref.id))
    expect(members).toHaveLength(observation!.confidence.n)
    expect(evidence.from).toBe(days[3]!.localDayKey)
    expect(evidence.to).toBe(days.at(-1)!.localDayKey)
  })

  it('attaches the same evidence to ordinary detector verdicts without altering any tested sample', () => {
    const verdict = detectPatterns({ days, tier: 'free', manifestVersion: 1, seed: 'provenance' })
      .find((candidate) => candidate.templateId === test.id)!
    expect(verdict).toBeDefined()
    expect(verdict.contextJson.dayEvidence).toEqual(dayEvidenceOf(observation!, test, days))
    expect(verdict.contextJson.n).toBe(117)
  })

  it.each([
    ['pattern-daylight', 'day', 'night'],
    ['pattern-weather-kind', 'clear', 'rain'],
    ['pattern-moon-sign', 'aries', 'taurus'],
    ['pattern-natal-moon', 'contact', 'no-contact'],
  ])('preserves exact categorical assignments and outcome-day slots for %s', (id, left, right) => {
    const candidate = { ...test, id, rows: test.rows.map((row, index) => ({ ...row, value: index % 2 ? left! : right! })) }
    const input = { ...observation!, test: id }
    const before = JSON.stringify({ input, candidate, days })
    const evidence = dayEvidenceOf(input, candidate, days)!
    for (const group of evidence.groups) {
      expect(group.days).toEqual(candidate.rows
        .filter((row) => row.value === group.conditionKey && input.evidence.some((ref) => ref.id === row.key))
        .map((row) => ({ localDayKey: row.key, moodSlot: days.find((day) => day.localDayKey === row.key)!.moodSlot })))
    }
    expect(JSON.stringify({ input, candidate, days })).toBe(before)
  })

  it.each(['pattern-cloud', 'pattern-pressure-fall', 'pattern-rain-lead', 'pattern-moon-phase', 'unknown'])('leaves %s without an invented split', (id) => {
    expect(dayEvidenceOf({ ...observation!, test: id }, { ...test, id }, days)).toBeUndefined()
  })

  it('fails closed on unsupported tests, missing samples, duplicate days and oversized samples', () => {
    const derive = (overrides: Partial<AssociationObservation>, sample = days, candidate = test) =>
      dayEvidenceOf({ ...observation!, ...overrides }, candidate, sample)
    expect(derive({}, days, { ...test, testKind: 'spearman' })).toBeUndefined()
    expect(derive({ evidence: [] })).toBeUndefined()
    expect(derive({}, days.slice(4))).toBeUndefined()
    expect(derive({}, [...days, days[0]!])).toBeUndefined()
    expect(derive({}, days, { ...test, rows: [...test.rows, test.rows[3]!] })).toBeUndefined()
    expect(derive({ evidence: [...observation!.evidence, observation!.evidence[0]!] })).toBeUndefined()
    expect(derive({ evidence: Array.from({ length: 181 }, () => observation!.evidence[0]!) })).toBeUndefined()
    expect(derive({ evidence: observation!.evidence.map((ref) => ({ ...ref, role: 'recent' })) })).toBeUndefined()
  })
})
