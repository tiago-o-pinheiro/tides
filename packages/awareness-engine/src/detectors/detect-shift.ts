import { signalCoverage } from '../signal-coverage/signal-coverage'
import { heuristicConfidence } from '../confidence/heuristic-confidence'
import { selectSignalPoints } from '../series/select-signal-points'
import type { SignalPoint } from '../series/select-signal-points'
import { SHIFT_DEFAULTS } from '../shift-defaults'
import { cliffsDelta } from '../stats/cliffs-delta'
import type { AwarenessEvent, EvidenceRef, ShiftDirection, ShiftObservation, ShiftWindows, SignalSpec } from '../types'

const DAY_MS = 86_400_000

const sumOf = (points: readonly SignalPoint[]): number => {
  let sum = 0
  for (const point of points) sum += point.value
  return sum
}

const valuesOf = (points: readonly SignalPoint[]): readonly number[] => points.map((point) => point.value)

export const detectShift = (input: {
  readonly events: readonly AwarenessEvent[]
  readonly signal: SignalSpec
  readonly asOf: string
  readonly windows?: ShiftWindows
}): ShiftObservation | null => {
  const { events, signal, asOf } = input
  const asOfMs = Date.parse(asOf)
  if (!Number.isFinite(asOfMs)) return null
  const { recentDays, baselineDays } = input.windows ?? SHIFT_DEFAULTS.windows
  if (!(Number.isFinite(recentDays) && recentDays > 0 && Number.isFinite(baselineDays) && baselineDays > 0)) return null

  if (signal.optional !== undefined) {
    const coverage = signalCoverage(events, signal, asOfMs, recentDays + baselineDays)
    if (!(coverage >= signal.optional.minCoverage)) return null
  }

  const points = selectSignalPoints(events, signal, asOfMs, recentDays + baselineDays)
  const recent = points.filter((point) => point.ageDays < recentDays)
  const baseline = points.filter((point) => point.ageDays >= recentDays)
  const late = recent.filter((point) => point.ageDays < recentDays / 2)
  const early = recent.filter((point) => point.ageDays >= recentDays / 2)

  const nR = recent.length
  const nB = baseline.length
  if (nR < SHIFT_DEFAULTS.minRecent || nB < SHIFT_DEFAULTS.minBaseline) return null

  const F = signal.meaningfulDelta
  const sumR = sumOf(recent)
  const sumB = sumOf(baseline)
  const crossed = sumR * nB - sumB * nR
  if (!(Math.abs(crossed) >= F * nR * nB)) return null
  const direction: ShiftDirection = crossed > 0 ? 'higher' : 'lower'
  const s = direction === 'higher' ? 1 : -1

  const delta = cliffsDelta(valuesOf(recent), valuesOf(baseline))
  if (!(s * delta >= SHIFT_DEFAULTS.minCliffsDelta)) return null

  const nL = late.length
  if (nL === 0) return null
  const sumL = sumOf(late)
  if (!(s * (sumL * nB - sumB * nL) >= F * nL * nB)) return null

  const nE = early.length
  const sumE = sumOf(early)
  if (nE > 0 && !(s * (sumE * nB - sumB * nE) >= F * SHIFT_DEFAULTS.earlyHalfFraction * nE * nB)) return null

  const baselineMean = sumB / nB
  const recentMean = sumR / nR
  const nEff = (2 * nR * nB) / (nR + nB)
  const lateLift = s * (sumL / nL - baselineMean)
  const consistency =
    nE > 0
      ? Math.min(1, Math.min(lateLift, s * (sumE / nE - baselineMean)) / F)
      : SHIFT_DEFAULTS.consistencyWhenEarlyEmpty
  const newestRecentAgeDays = Math.min(...recent.map((point) => point.ageDays))
  const confidence = heuristicConfidence(
    {
      sampleAdequacy: Math.min(1, nEff / SHIFT_DEFAULTS.adequacyTarget),
      effect: Math.abs(delta),
      consistency,
      recency: 1 - newestRecentAgeDays / recentDays,
    },
    { nEff, replicated: nE > 0 },
  )

  const recentAfter = new Date(asOfMs - recentDays * DAY_MS).toISOString()
  const recentSpan = { after: recentAfter, through: new Date(asOfMs).toISOString() }
  const baselineSpan = {
    after: new Date(asOfMs - (recentDays + baselineDays) * DAY_MS).toISOString(),
    through: recentAfter,
  }
  const evidence: readonly EvidenceRef[] = [
    ...recent.map((point): EvidenceRef => ({ kind: 'event', id: point.id, role: 'recent' })),
    ...baseline.map((point): EvidenceRef => ({ kind: 'event', id: point.id, role: 'baseline' })),
  ]

  return {
    id: `shift:${signal.key}:${direction}:${recentSpan.after}/${recentSpan.through}`,
    type: 'shift',
    signal: signal.key,
    direction,
    period: { recent: recentSpan, baseline: baselineSpan },
    confidence,
    evidence,
    stats: {
      recentMean,
      baselineMean,
      meanDelta: recentMean - baselineMean,
      cliffsDelta: delta,
      nRecent: nR,
      nBaseline: nB,
    },
  }
}

