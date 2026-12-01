import type { PatternInput } from '../types'
import type { PatternTuning } from '../tuning'
import { detectPatterns } from '../detect-patterns'
import { getPatternCopy } from '../get-pattern-copy'

export interface Evaluation {
  mature: boolean
  surfaced: boolean
  servable: boolean
  templateIds: string[]
  servedEventKey: string | null
}

const NOTHING: Evaluation = {
  mature: false,
  surfaced: false,
  servable: false,
  templateIds: [],
  servedEventKey: null,
}

/**
 * Mirrors what a real dispatch does, in order: the maturity gate that
 * `dispatch-pattern-if-due.use-case.ts` applies before the engine is ever
 * called, then the engine, then the copy lookup that decides whether a
 * verdict can actually reach a screen.
 */
export const evaluateUnderTuning = (input: PatternInput, tuning: PatternTuning): Evaluation => {
  if (input.days.length < tuning.gates.globalMinEntries) return NOTHING
  const verdicts = detectPatterns(input, tuning)
  const served = verdicts.find((verdict) => getPatternCopy(verdict, 'en') !== undefined)
  return {
    mature: true,
    surfaced: verdicts.length > 0,
    servable: served !== undefined,
    templateIds: verdicts.map((verdict) => verdict.templateId),
    servedEventKey: served?.eventKey ?? null,
  }
}
