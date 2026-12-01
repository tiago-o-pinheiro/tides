import type { PatternTuning } from '../tuning'

// Literal snapshots rather than spreads of the live GATES/FLOORS: the whole
// point of the run is to compare two named constant sets, so the meaning of
// each arm must not silently follow a later edit to the production values.
// `gate-sets.spec.ts` asserts SHIPPING_TUNING still matches what ships.
export const PRE_4B_TUNING: PatternTuning = {
  gates: {
    globalMinEntries: 60,
    continuousMinN: 45,
    lunarContinuousMinN: 45,
    cellMinN: 8,
    minCells: 2,
    weatherCoverageMin: 0.6,
    densityMin: 0.5,
    windowMaxDays: 180,
    lunarMinSpanDays: 88.6,
    replicationMinHalfN: 10,
  },
  floors: { rho: 0.3, epsilonSq: 0.09, r2: 0.09, lunarRho: 0.4, lunarEpsilonSq: 0.16, lunarR2: 0.16 },
}

export const SHIPPING_TUNING: PatternTuning = {
  gates: { ...PRE_4B_TUNING.gates, globalMinEntries: 45, continuousMinN: 30, lunarContinuousMinN: 45 },
  floors: { ...PRE_4B_TUNING.floors, rho: 0.4 },
}
