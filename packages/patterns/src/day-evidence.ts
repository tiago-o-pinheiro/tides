import type { AssociationObservation, AssociationTest } from '@tides/awareness-engine'
import type { PatternDay, PatternDayEvidence } from './types'

const SUPPORTED_TESTS = new Set(['pattern-daylight', 'pattern-weather-kind', 'pattern-moon-sign', 'pattern-natal-moon'])

export const dayEvidenceOf = (
  observation: AssociationObservation,
  test: AssociationTest,
  days: readonly PatternDay[],
): PatternDayEvidence | undefined => {
  if (test.testKind !== 'oneway' || observation.test !== test.id || !SUPPORTED_TESTS.has(test.id)) return undefined
  const refs = observation.evidence
  if (refs.length === 0 || refs.length > 180 || refs.length !== observation.confidence.n) return undefined
  const rowsByKey = new Map(test.rows.map((row) => [row.key, row]))
  const daysByKey = new Map(days.map((day) => [day.localDayKey, day]))
  if (rowsByKey.size !== test.rows.length || daysByKey.size !== days.length) return undefined
  const seen = new Set<string>()
  const groups = new Map<string, PatternDayEvidence['groups'][number]['days']>()
  for (const ref of refs) {
    if (ref.kind !== 'day' || ref.role !== 'sample' || seen.has(ref.id)) return undefined
    const row = rowsByKey.get(ref.id)
    const day = daysByKey.get(ref.id)
    if (!row || !day || typeof row.value !== 'string' || row.value.length === 0) return undefined
    seen.add(ref.id)
    const members = groups.get(row.value) ?? []
    members.push({ localDayKey: day.localDayKey, moodSlot: day.moodSlot })
    groups.set(row.value, members)
  }
  if (groups.size < 2) return undefined
  const keys = [...seen].sort()
  return {
    version: 1,
    from: keys[0]!,
    to: keys[keys.length - 1]!,
    groups: [...groups.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([conditionKey, members]) => ({
      conditionKey,
      days: members.sort((a, b) => a.localDayKey.localeCompare(b.localDayKey)),
    })),
  }
}
