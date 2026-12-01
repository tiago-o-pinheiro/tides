import { dayKeyToEpochDay, dayOfYearAngle } from '../local-day'
import { benjaminiHochberg } from '../stats/bh-fdr'
import { circularFit, circularLinear } from '../stats/circular-linear'
import { onewayEffect, permutationOneWay, type OneWayEffect } from '../stats/permutation-oneway'
import { partialSpearman } from '../stats/partial-spearman'
import { createSeededRng } from '../stats/seeded-rng'
import { spearman } from '../stats/spearman'
import { spearmanBlockBootstrap } from '../stats/spearman-block-bootstrap'
import { clearsEffectFloor } from './clears-effect-floor'
import { compareCandidateStrength } from './compare-candidate-strength'
import type {
  AssociationDirection,
  AssociationGates,
  AssociationTest,
  AssociationTestKind,
  DetectAssociationsInput,
} from './types'
import type { AssociationObservation, EvidenceRef, StatisticalConfidence } from '../types'

const DEFAULT_RESAMPLES = 1000
const DEFAULT_FDR_Q = 0.05

interface Row {
  key: string
  epochDay: number
  value: number | string
  outcome: number
  seasonSin: number
  seasonCos: number
}

interface Candidate {
  test: AssociationTest
  rows: Row[]
  effect: number
  p: number
  q: number
  priority: number
  direction: AssociationDirection
  detail: string | null
  focusLabel: string | null
  halfSplit: { a: number; b: number } | null
}

const signOf = (value: number): -1 | 0 | 1 => (value > 0 ? 1 : value < 0 ? -1 : 0)

const numericSeries = (rows: Row[]): { x: number[]; y: number[] } => ({
  x: rows.map((row) => row.value as number),
  y: rows.map((row) => row.outcome),
})

const labelSeries = (rows: Row[]): { labels: string[]; y: number[] } => ({
  labels: rows.map((row) => row.value as string),
  y: rows.map((row) => row.outcome),
})

const buildRows = (test: AssociationTest): Row[] =>
  test.rows.map((row) => {
    if (!test.seasonControl) {
      return { key: row.key, epochDay: dayKeyToEpochDay(row.key), value: row.value, outcome: row.outcome, seasonSin: 0, seasonCos: 0 }
    }
    const seasonAngle = dayOfYearAngle(row.key)
    return {
      key: row.key,
      epochDay: dayKeyToEpochDay(row.key),
      value: row.value,
      outcome: row.outcome,
      seasonSin: Math.sin(seasonAngle),
      seasonCos: Math.cos(seasonAngle),
    }
  })

const cellFilteredRows = (rows: Row[], gates: AssociationGates): Row[] | null => {
  const counts = new Map<string, number>()
  for (const row of rows) counts.set(row.value as string, (counts.get(row.value as string) ?? 0) + 1)
  const keptCells = new Set(
    [...counts.entries()].filter(([, count]) => count >= gates.cellMinN).map(([label]) => label),
  )
  if (keptCells.size < gates.minCells) return null
  return rows.filter((row) => keptCells.has(row.value as string))
}

const focusCellOf = (
  test: AssociationTest,
  effect: OneWayEffect,
): { label: string; direction: AssociationDirection } | null => {
  if (test.referenceCell !== undefined) {
    const cell = effect.cellSummaries.find((summary) => summary.label === test.referenceCell)
    if (!cell || cell.mean === effect.grandMean) return null
    return { label: cell.label, direction: cell.mean > effect.grandMean ? 'higher' : 'lower' }
  }
  let best: { label: string; mean: number } | null = null
  let bestDeviation = 0
  let tie = false
  for (const summary of effect.cellSummaries) {
    const deviation = Math.abs(summary.mean - effect.grandMean)
    if (best === null || deviation > bestDeviation) {
      best = summary
      bestDeviation = deviation
      tie = false
    } else if (deviation === bestDeviation) {
      tie = true
    }
  }
  if (!best || tie || bestDeviation === 0) return null
  return { label: best.label, direction: best.mean > effect.grandMean ? 'higher' : 'lower' }
}

const runTest = (
  test: AssociationTest,
  seed: string,
  gates: AssociationGates,
  resamples: number,
): Candidate | null => {
  const rows = buildRows(test)
  const rng = createSeededRng(`${seed}:${test.id}`)

  if (test.testKind === 'spearman') {
    if (rows.length < test.minRows) return null
    const { x, y } = numericSeries(rows)
    const result = spearmanBlockBootstrap(x, y, rng, resamples)
    if (!result || result.observed === 0) return null
    return {
      test,
      rows,
      effect: result.observed,
      p: result.pValue,
      q: 1,
      priority: result.observed * result.observed,
      direction: result.observed > 0 ? 'higher' : 'lower',
      detail: null,
      focusLabel: null,
      halfSplit: null,
    }
  }

  if (test.testKind === 'circular') {
    if (rows.length < test.minRows || !test.peakLabel) return null
    const { x, y } = numericSeries(rows)
    const result = circularLinear(x, y, rng, resamples)
    if (!result) return null
    return {
      test,
      rows,
      effect: result.r2,
      p: result.p,
      q: 1,
      priority: result.r2,
      direction: 'higher',
      detail: test.peakLabel(result.peakAngle),
      focusLabel: null,
      halfSplit: null,
    }
  }

  const usableRows = cellFilteredRows(rows, gates)
  if (!usableRows) return null
  const { labels, y } = labelSeries(usableRows)
  const result = permutationOneWay(y, labels, rng, resamples)
  if (!result) return null
  const focus = focusCellOf(test, result)
  if (!focus) return null
  return {
    test,
    rows: usableRows,
    effect: result.epsilonSq,
    p: result.p,
    q: 1,
    priority: Math.max(result.epsilonSq, 0),
    direction: focus.direction,
    detail: test.referenceCell === undefined ? focus.label : null,
    focusLabel: focus.label,
    halfSplit: null,
  }
}

const seasonPartialSurvives = (candidate: Candidate): boolean => {
  const { x, y } = numericSeries(candidate.rows)
  const partial = partialSpearman(x, y, {
    sin: candidate.rows.map((row) => row.seasonSin),
    cos: candidate.rows.map((row) => row.seasonCos),
  })
  if (partial === null) return false
  return Math.abs(partial) >= candidate.test.floor
}

const replicateAcrossSplit = (
  candidate: Candidate,
  splitEpochDay: number,
  gates: AssociationGates,
): { a: number; b: number } | null => {
  const rowsA = candidate.rows.filter((row) => row.epochDay < splitEpochDay)
  const rowsB = candidate.rows.filter((row) => row.epochDay >= splitEpochDay)
  const { floor, testKind } = candidate.test

  if (testKind === 'spearman') {
    if (rowsA.length < gates.replicationMinHalfN || rowsB.length < gates.replicationMinHalfN) return null
    const seriesA = numericSeries(rowsA)
    const seriesB = numericSeries(rowsB)
    const rhoA = spearman(seriesA.x, seriesA.y)
    const rhoB = spearman(seriesB.x, seriesB.y)
    if (rhoA === null || rhoB === null) return null
    const fullSign = signOf(candidate.effect)
    if (signOf(rhoA) !== fullSign || signOf(rhoB) !== fullSign) return null
    if (Math.abs(rhoA) < floor || Math.abs(rhoB) < floor) return null
    return { a: rhoA, b: rhoB }
  }

  if (testKind === 'circular') {
    if (rowsA.length < gates.replicationMinHalfN || rowsB.length < gates.replicationMinHalfN) return null
    const seriesA = numericSeries(rowsA)
    const seriesB = numericSeries(rowsB)
    const fitA = circularFit(seriesA.x, seriesA.y)
    const fitB = circularFit(seriesB.x, seriesB.y)
    if (!fitA || !fitB) return null
    if (fitA.r2 < floor || fitB.r2 < floor) return null
    const peakLabel = candidate.test.peakLabel!
    if (peakLabel(fitA.peakAngle) !== candidate.detail) return null
    if (peakLabel(fitB.peakAngle) !== candidate.detail) return null
    return { a: fitA.r2, b: fitB.r2 }
  }

  const usableRowsA = cellFilteredRows(rowsA, gates)
  const usableRowsB = cellFilteredRows(rowsB, gates)
  if (!usableRowsA || !usableRowsB) return null
  const seriesA = labelSeries(usableRowsA)
  const seriesB = labelSeries(usableRowsB)
  const effectA = onewayEffect(seriesA.y, seriesA.labels)
  const effectB = onewayEffect(seriesB.y, seriesB.labels)
  if (!effectA || !effectB) return null
  const focusA = focusCellOf(candidate.test, effectA)
  const focusB = focusCellOf(candidate.test, effectB)
  if (!focusA || !focusB) return null
  if (focusA.label !== candidate.focusLabel || focusB.label !== candidate.focusLabel) return null
  if (focusA.direction !== candidate.direction || focusB.direction !== candidate.direction) return null
  if (effectA.epsilonSq < floor || effectB.epsilonSq < floor) return null
  return { a: effectA.epsilonSq, b: effectB.epsilonSq }
}

const rankOf = (candidate: Candidate) => ({ priority: candidate.priority, q: candidate.q, id: candidate.test.id })
const compareCandidates = (a: Candidate, b: Candidate): number =>
  compareCandidateStrength(rankOf(a), rankOf(b))

const EFFECT_KIND: Record<AssociationTestKind, StatisticalConfidence['effectKind']> = {
  spearman: 'rho',
  oneway: 'epsilonSq',
  circular: 'r2',
}

const toObservation = (candidate: Candidate): AssociationObservation => {
  const { test, direction, detail } = candidate
  const halfSplit = candidate.halfSplit!
  const evidence: EvidenceRef[] = candidate.rows.map((row) => ({ kind: 'day', id: row.key, role: 'sample' }))
  return {
    id: detail !== null ? `association:${test.id}:${direction}:${detail}` : `association:${test.id}:${direction}`,
    type: 'association',
    test: test.id,
    testKind: test.testKind,
    direction,
    detail,
    focusLabel: candidate.focusLabel,
    priority: candidate.priority,
    confidence: {
      basis: 'statistical',
      effectKind: EFFECT_KIND[test.testKind],
      effect: candidate.effect,
      p: candidate.p,
      q: candidate.q,
      n: evidence.length,
      halfSplit: { a: halfSplit.a, b: halfSplit.b },
    },
    evidence,
  }
}

export const detectAssociations = ({
  tests,
  seed,
  splitKey,
  gates,
  resamples = DEFAULT_RESAMPLES,
  fdrQ = DEFAULT_FDR_Q,
}: DetectAssociationsInput): AssociationObservation[] => {
  const candidates: Candidate[] = []
  for (const test of tests) {
    const candidate = runTest(test, seed, gates, resamples)
    if (candidate) candidates.push(candidate)
  }
  if (candidates.length === 0) return []

  const fdr = benjaminiHochberg(
    candidates.map((candidate) => ({ id: candidate.test.id, p: candidate.p })),
    fdrQ,
  )
  const fdrSurvivorIds = new Set(fdr.survivors)
  let survivors = candidates.filter((candidate) => fdrSurvivorIds.has(candidate.test.id))
  for (const candidate of survivors) candidate.q = fdr.qValues.get(candidate.test.id) ?? 1

  survivors = survivors.filter((candidate) =>
    clearsEffectFloor(candidate.test.testKind, candidate.effect, candidate.test.floor),
  )

  survivors = survivors.filter(
    (candidate) =>
      candidate.test.testKind !== 'spearman' || !candidate.test.seasonControl || seasonPartialSurvives(candidate),
  )

  const splitEpochDay = dayKeyToEpochDay(splitKey)
  survivors = survivors.filter((candidate) => {
    const halfSplit = replicateAcrossSplit(candidate, splitEpochDay, gates)
    if (!halfSplit) return false
    candidate.halfSplit = halfSplit
    return true
  })

  const groups = new Set<string>()
  for (const candidate of survivors) if (candidate.test.group !== null) groups.add(candidate.test.group)
  const strongestByGroup = new Map<string, Candidate>()
  for (const group of groups) {
    const strongest = survivors.filter((candidate) => candidate.test.group === group).sort(compareCandidates)[0]
    if (strongest) strongestByGroup.set(group, strongest)
  }
  survivors = survivors.filter(
    (candidate) => candidate.test.group === null || candidate === strongestByGroup.get(candidate.test.group),
  )

  survivors.sort(compareCandidates)
  return survivors.map(toObservation)
}
