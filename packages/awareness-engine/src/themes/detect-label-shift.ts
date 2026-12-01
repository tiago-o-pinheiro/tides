import { heuristicConfidence } from '../confidence/heuristic-confidence'
import { SHIFT_DEFAULTS } from '../shift-defaults'
import { benjaminiHochberg } from '../stats/bh-fdr'
import { fisherExactOneSided, logFactorialTable } from '../stats/fisher-exact'
import type {
  AwarenessEvent,
  EvidenceRef,
  LabelShiftDirection,
  LabelShiftObservation,
  LabelSignalSpec,
  ShiftWindows,
} from '../types'
import { selectLabelledEvents, type LabelledEvent } from './eligible-label-events'

const DAY_MS = 86_400_000
const MIN_PER_WINDOW = 5
const MIN_OCCURRENCES = 3
const MIN_RATE_GAP = 0.25

interface Passing {
  label: string
  direction: LabelShiftDirection
  kR: number
  kB: number
  kE: number
  kL: number
  p: number
  passesGates: boolean
}

const countWith = (events: readonly LabelledEvent[], label: string): number => {
  let count = 0
  for (const event of events) if (event.labels.has(label)) count++
  return count
}

export const detectLabelShift = (input: {
  readonly events: readonly AwarenessEvent[]
  readonly signal: LabelSignalSpec
  readonly asOf: string
  readonly windows?: ShiftWindows
  readonly fdrQ?: number
}): LabelShiftObservation[] => {
  const { events, signal, asOf, fdrQ = 0.05 } = input
  const asOfMs = Date.parse(asOf)
  if (!Number.isFinite(asOfMs)) return []
  const { recentDays, baselineDays } = input.windows ?? SHIFT_DEFAULTS.windows
  if (!(Number.isFinite(recentDays) && recentDays > 0 && Number.isFinite(baselineDays) && baselineDays > 0)) return []

  const eligible = selectLabelledEvents(events, signal, asOfMs, recentDays + baselineDays)
  const recent = eligible.filter((event) => event.ageDays < recentDays)
  const baseline = eligible.filter((event) => event.ageDays >= recentDays)
  const late = recent.filter((event) => event.ageDays < recentDays / 2)
  const early = recent.filter((event) => event.ageDays >= recentDays / 2)
  const nR = recent.length
  const nB = baseline.length
  const nL = late.length
  const nE = early.length
  if (nR < MIN_PER_WINDOW || nB < MIN_PER_WINDOW || nL === 0) return []

  const labels = new Set<string>()
  for (const event of eligible) for (const label of event.labels) labels.add(label)

  const logFactorials = logFactorialTable(nR + nB)
  const tested: Passing[] = []
  for (const label of [...labels].sort()) {
    const kR = countWith(recent, label)
    const kB = countWith(baseline, label)
    const kL = countWith(late, label)
    const kE = countWith(early, label)
    const rateR = kR / nR
    const rateB = kB / nB
    const more = kR >= MIN_OCCURRENCES && rateR - rateB >= MIN_RATE_GAP && kL >= 1
    const less = kB >= MIN_OCCURRENCES && rateB - rateR >= MIN_RATE_GAP && kL === 0
    const direction: LabelShiftDirection = rateR >= rateB ? 'more' : 'less'
    const p = fisherExactOneSided(
      { a: kR, b: nR - kR, c: kB, d: nB - kB },
      direction === 'more' ? 'greater' : 'less',
      logFactorials,
    )
    tested.push({ label, direction, kR, kB, kE, kL, p, passesGates: direction === 'more' ? more : less })
  }

  const fdr = benjaminiHochberg(
    tested.map((item) => ({ id: item.label, p: item.p })),
    fdrQ,
  )
  const survivors = new Set(fdr.survivors)
  const passing = tested.filter((item) => item.passesGates)
  if (passing.length === 0) return []

  const recentAfter = new Date(asOfMs - recentDays * DAY_MS).toISOString()
  const recentSpan = { after: recentAfter, through: new Date(asOfMs).toISOString() }
  const baselineSpan = {
    after: new Date(asOfMs - (recentDays + baselineDays) * DAY_MS).toISOString(),
    through: recentAfter,
  }
  const nEff = (2 * nR * nB) / (nR + nB)
  const newestRecentAgeDays = Math.min(...recent.map((event) => event.ageDays))

  const observations: LabelShiftObservation[] = []
  for (const item of passing) {
    if (!survivors.has(item.label)) continue
    const rateR = item.kR / nR
    const rateB = item.kB / nB
    const lateSide = Math.sign(item.kL / nL - rateB)
    const consistency =
      nE > 0 ? (Math.sign(item.kE / nE - rateB) === lateSide ? 1 : 0) : SHIFT_DEFAULTS.consistencyWhenEarlyEmpty
    const confidence = heuristicConfidence(
      {
        sampleAdequacy: Math.min(1, nEff / SHIFT_DEFAULTS.adequacyTarget),
        effect: Math.abs(rateR - rateB),
        consistency,
        recency: 1 - newestRecentAgeDays / recentDays,
      },
      { nEff, replicated: nE > 0 && consistency === 1 },
    )
    const evidence: readonly EvidenceRef[] = [
      ...recent
        .filter((event) => event.labels.has(item.label))
        .map((event): EvidenceRef => ({ kind: 'event', id: event.id, role: 'recent' })),
      ...baseline
        .filter((event) => event.labels.has(item.label))
        .map((event): EvidenceRef => ({ kind: 'event', id: event.id, role: 'baseline' })),
    ]
    observations.push({
      id: `label-shift:${signal.key}:${item.label}:${item.direction}:${recentSpan.after}/${recentSpan.through}`,
      type: 'label-shift',
      signal: signal.key,
      label: item.label,
      direction: item.direction,
      period: { recent: recentSpan, baseline: baselineSpan },
      confidence,
      stats: {
        kR: item.kR,
        nR,
        kB: item.kB,
        nB,
        rateR,
        rateB,
        p: item.p,
        q: fdr.qValues.get(item.label) ?? 1,
      },
      evidence,
    })
  }
  return observations.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
}
