import { GATES, type PatternGates } from './gates'
import { FLOORS, type PatternFloors } from './floors'

export interface PatternTuning {
  gates: PatternGates
  floors: PatternFloors
}

export const DEFAULT_TUNING: PatternTuning = { gates: GATES, floors: FLOORS }
