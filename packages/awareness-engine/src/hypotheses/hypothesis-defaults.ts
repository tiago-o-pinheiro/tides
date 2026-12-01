import type { ConfidenceLevel } from '../types'

export const HYPOTHESIS_DEFAULTS = Object.freeze({
  prior: 0.3,
  likelihoodRatio: Object.freeze({ low: 1.5, moderate: 3, strong: 6, statistical: 6 }),
  reliability: Object.freeze({ heuristic: 0.8, statistical: 1 }),
  userConfirmWeight: Math.log(9),
  conflictPenalty: 1.5,
  ageRate: 0.05,
  ageGraceDays: 7,
  levels: Object.freeze({ moderate: 0.6, strong: 0.8 }),
  supportHalfLifeDays: 13,
  confirmedHalfLifeDays: 26,
  initialSupport: Object.freeze({ moderate: 0.6, strong: 0.8, statistical: 0.8 }),
  expireBelow: 0.15,
  minLevelToCreate: 'moderate' as ConfidenceLevel,
  minLevelToContradict: 'moderate' as ConfidenceLevel,
  historicalCapDays: 180,
  basedOnCap: 30,
})
