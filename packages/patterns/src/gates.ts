import type { PatternDay } from './types'
import { assessDayWindow } from '@tides/awareness-engine'

export const GATES = {
  globalMinEntries: 45,
  continuousMinN: 30,
  // The circular path is lunar-only, so `continuousMinN` reached the moon as
  // a side effect when 4b lowered it to 30 for weather. The 4b table lists
  // every lunar constant as unchanged; this pins the lunar continuous paths
  // (circular today, any future lunar spearman) at the pre-4b 45 so that is
  // literally true. It does not follow `continuousMinN` — moving it needs its
  // own lunar false-positive evidence.
  lunarContinuousMinN: 45,
  cellMinN: 8,
  minCells: 2,
  weatherCoverageMin: 0.6,
  densityMin: 0.5,
  windowMaxDays: 180,
  lunarMinSpanDays: 88.6,
  // Floor for each temporal-split half in the replication gate (correlation
  // paths: spearman, circular). Below this, the attainable correlation
  // values are too coarse for the floor check to mean anything — at n=3,
  // Spearman's rho can only ever land on {-1, -0.5, 0.5, 1}, so any 3-point
  // half trivially clears a 0.3-0.4 floor regardless of whether a real
  // relationship exists. 10 keeps the discretization fine enough that
  // clearing the floor reflects the data, not the sample size.
  replicationMinHalfN: 10,
} as const

export type PatternGates = { readonly [K in keyof typeof GATES]: number }

export interface WindowAssessment {
  days: PatternDay[]
  spanDays: number
  coverage: number
  dark: boolean
  weatherSuppressed: boolean
  lunarEligible: boolean
}

export const assessWindow = (
  rawDays: PatternDay[],
  gates: PatternGates = GATES,
): WindowAssessment => {
  const assessment = assessDayWindow(
    rawDays,
    {
      windowMaxDays: gates.windowMaxDays,
      minEntries: gates.globalMinEntries,
      densityMin: gates.densityMin,
      coverageMin: gates.weatherCoverageMin,
    },
    (day) => day.weather !== null,
  )
  return {
    days: assessment.days,
    spanDays: assessment.spanDays,
    coverage: assessment.coverage,
    dark: assessment.dark,
    weatherSuppressed: assessment.coverageSuppressed,
    lunarEligible: assessment.days.length > 0 && assessment.spanDays >= gates.lunarMinSpanDays,
  }
}
