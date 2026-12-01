import type { PatternDay, PatternInput, PatternVerdict } from './types'
import { MANIFEST_VERSION, TEST_MANIFEST, type ManifestEntry } from './manifest'
import { assessWindow } from './gates'
import { effectFloor } from './floors'
import { DEFAULT_TUNING, type PatternTuning } from './tuning'
import {
  compareCandidateStrength as compareAssociationStrength,
  detectAssociations,
  dayKeyToEpochDay,
  type AssociationObservation,
  type AssociationRow,
  type AssociationTest,
} from '@tides/awareness-engine'
import { dayEvidenceOf } from './day-evidence'
import { moonPhaseBucket } from './moon-phase-bucket'

const FDR_Q = 0.05
const RESAMPLES = 1000

type RankedCandidate = {
  priority: number
  q: number
  entry: { templateId: string }
}

export const compareCandidateStrength = (a: RankedCandidate, b: RankedCandidate): number =>
  compareAssociationStrength(
    { priority: a.priority, q: a.q, id: a.entry.templateId },
    { priority: b.priority, q: b.q, id: b.entry.templateId },
  )

const buildRows = (
  entry: ManifestEntry,
  days: PatternDay[],
  byEpochDay: Map<number, PatternDay>,
): AssociationRow[] => {
  const rows: AssociationRow[] = []
  for (const day of days) {
    const epochDay = dayKeyToEpochDay(day.localDayKey)
    const value = entry.extract(day, byEpochDay.get(epochDay - 1) ?? null, byEpochDay.get(epochDay + 1) ?? null)
    if (value === null) continue
    if (typeof value === 'number' && !Number.isFinite(value)) continue
    rows.push({ key: day.localDayKey, value, outcome: day.intensity })
  }
  return rows
}

const toAssociationTest = (
  entry: ManifestEntry,
  days: PatternDay[],
  byEpochDay: Map<number, PatternDay>,
  tuning: PatternTuning,
): AssociationTest => ({
  id: entry.templateId,
  testKind: entry.testKind,
  rows: buildRows(entry, days, byEpochDay),
  minRows: entry.lunar ? tuning.gates.lunarContinuousMinN : tuning.gates.continuousMinN,
  floor: effectFloor(entry.testKind, entry.lunar, tuning.floors),
  seasonControl: entry.weather,
  group: entry.weather ? 'weather' : null,
  ...(entry.referenceCell !== undefined ? { referenceCell: entry.referenceCell } : {}),
  peakLabel: moonPhaseBucket,
})

export const detectPatterns = (
  input: PatternInput,
  tuning: PatternTuning = DEFAULT_TUNING,
): PatternVerdict[] => {
  if (input.manifestVersion !== MANIFEST_VERSION) return []
  const window = assessWindow(input.days, tuning.gates)
  if (window.dark) return []

  const byEpochDay = new Map(window.days.map((day) => [dayKeyToEpochDay(day.localDayKey), day]))
  const astrologyEnabled = input.astrologyEnabled ?? false
  const eligibleEntries = TEST_MANIFEST.filter(
    (entry) =>
      (input.tier === 'full' || entry.tier === 'core') &&
      !(entry.tier === 'astro' && !astrologyEnabled) &&
      !(entry.weather && window.weatherSuppressed) &&
      !(entry.lunar && !window.lunarEligible),
  )

  const tests = eligibleEntries.map((entry) => toAssociationTest(entry, window.days, byEpochDay, tuning))
  const testsById = new Map(tests.map((test) => [test.id, test]))
  const observations = detectAssociations({
    tests,
    seed: input.seed,
    splitKey: (window.days[Math.ceil(window.days.length / 2)] ?? window.days[window.days.length - 1]!).localDayKey,
    gates: tuning.gates,
    resamples: RESAMPLES,
    fdrQ: FDR_Q,
  })

  const entriesById = new Map(eligibleEntries.map((entry) => [entry.templateId, entry]))

  const toVerdict = (observation: AssociationObservation): PatternVerdict => {
    const entry = entriesById.get(observation.test)!
    const { confidence, direction, detail } = observation
    const dayEvidence = dayEvidenceOf(observation, testsById.get(observation.test)!, window.days)
    const statistic =
      confidence.effectKind === 'rho'
        ? { rho: confidence.effect }
        : confidence.effectKind === 'epsilonSq'
          ? { epsilonSq: confidence.effect }
          : { r2: confidence.effect }

    const eventKey =
      detail !== null
        ? `${entry.variable}:${direction}:${entry.lagFrame}:${detail}`
        : `${entry.variable}:${direction}:${entry.lagFrame}`

    return {
      templateId: entry.templateId,
      eventKey,
      variable: entry.variable,
      direction,
      lagFrame: entry.lagFrame,
      moodTarget: 'intensity',
      contextJson: {
        schemaKind: 'pattern-audit',
        ...(dayEvidence !== undefined ? { dayEvidence } : {}),
        manifestVersion: MANIFEST_VERSION,
        ...statistic,
        p: confidence.p,
        q: confidence.q,
        n: confidence.n,
        windowDays: window.spanDays,
        halfSplit: { a: confidence.halfSplit.a, b: confidence.halfSplit.b },
        coverage: window.coverage,
        templateId: entry.templateId,
        variable: entry.variable,
        direction,
        lagFrame: entry.lagFrame,
        requiredTier: entry.tier,
      },
      priority: observation.priority,
      ...(detail !== null ? { detail } : {}),
    }
  }

  // The full ranked list, highest priority first — `[0]` is still the sole
  // top survivor every existing caller reads, kept for compatibility;
  // dispatch now falls through the rest when the top has no shippable copy.
  return observations.map(toVerdict)
}
