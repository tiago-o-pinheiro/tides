import type { DetectorCost, ShiftWindows } from './types'

export const SHIFT_DEFAULTS = Object.freeze({
  windows: Object.freeze({ recentDays: 14, baselineDays: 16 }) as ShiftWindows,
  minRecent: 3,
  minBaseline: 3,
  minCliffsDelta: 0.4,
  earlyHalfFraction: 0.5,
  adequacyTarget: 10,
  weights: Object.freeze({ sampleAdequacy: 0.35, effect: 0.3, consistency: 0.25, recency: 0.1 }),
  consistencyWhenEarlyEmpty: 0.5,
  moderate: Object.freeze({ strength: 0.45, nEff: 4 }),
  strong: Object.freeze({ strength: 0.7, nEff: 6 }),
  cost: 'light' as DetectorCost,
})

export const SHIFT_DETECTOR = { type: 'shift', cost: 'light' } as const
