import { SHIFT_DEFAULTS } from '../shift-defaults'
import type { ConfidenceComponents, ConfidenceLevel, HeuristicConfidence } from '../types'

const LEVEL_ORDER: Readonly<Record<ConfidenceLevel, number>> = { low: 0, moderate: 1, strong: 2 }

export const heuristicConfidence = (
  components: ConfidenceComponents,
  context: { readonly nEff: number; readonly replicated: boolean },
): HeuristicConfidence => {
  const { weights, moderate, strong } = SHIFT_DEFAULTS
  const { sampleAdequacy, effect, consistency, recency } = components
  const positive = sampleAdequacy > 0 && effect > 0 && consistency > 0 && recency > 0
  const raw = positive
    ? Math.pow(sampleAdequacy, weights.sampleAdequacy) *
      Math.pow(effect, weights.effect) *
      Math.pow(consistency, weights.consistency) *
      Math.pow(recency, weights.recency)
    : 0
  const strength = Number.isFinite(raw) ? Math.min(1, Math.max(0, raw)) : 0
  let level: ConfidenceLevel = 'low'
  if (strength >= strong.strength && context.nEff >= strong.nEff && context.replicated) level = 'strong'
  else if (strength >= moderate.strength && context.nEff >= moderate.nEff) level = 'moderate'
  return { basis: 'heuristic', strength, level, components: { ...components } }
}

export const meetsLevel = (confidence: HeuristicConfidence, level: ConfidenceLevel): boolean =>
  LEVEL_ORDER[confidence.level] >= LEVEL_ORDER[level]
