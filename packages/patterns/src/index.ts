export type {
  PatternDirection,
  LagFrame,
  PatternTier,
  PatternWeather,
  PatternDay,
  PatternDayEvidence,
  PatternInput,
  PatternHalfSplit,
  PatternAuditEnvelope,
  PatternVerdict,
} from './types'

export { detectPatterns } from './detect-patterns'
export { getPatternCopy, interpolateSign } from './get-pattern-copy'
export type { PatternCopy } from './get-pattern-copy'
export { detectLeaning, LEANING_FAMILIES, LEANING_GATES } from './leaning'
export type { LeaningFamily, LeaningVerdict } from './leaning'
export { getLeaningCopy } from './get-leaning-copy'
export type { LeaningCopy, LeaningCopySelector } from './get-leaning-copy'
export { PATTERN_COPY } from './catalog/pattern-copy'
export { LEANING_COPY } from './catalog/leaning-copy'
export { UNVETTED_COPY } from './catalog/unvetted-copy'
export { lintPatternCopy, LINT_RULES } from './catalog/copy-lint'
export type { CopyLintOptions, CopyLintRules } from './catalog/copy-lint'
export type {
  PatternCopyLang,
  LangCopy,
  PatternCopyLeaf,
  PatternCopyVariants,
  LeaningCopyLeaf,
  LeaningCopyVariants,
} from './catalog/types'
export { MANIFEST_VERSION, TEST_MANIFEST } from './manifest'
export type { ManifestEntry, TestKind } from './manifest'
export { GATES, assessWindow } from './gates'
export type { WindowAssessment, PatternGates } from './gates'
export { FLOORS, effectFloor, clearsFloor } from './floors'
export type { PatternFloors } from './floors'
export { DEFAULT_TUNING } from './tuning'
export type { PatternTuning } from './tuning'
export { WEATHER_FAMILIES, weatherCodeFamily } from './weather-code-family'
export type { WeatherFamily } from './weather-code-family'
export { MOON_PHASE_BUCKET_CENTERS, moonPhaseBucket } from './moon-phase-bucket'
export type { MoonPhaseBucket } from './moon-phase-bucket'

export {
  dayKeyToEpochDay,
  epochDayToDayKey,
  isNextCalendarDay,
  dayOfYearAngle,
  createSeededRng,
  fnv1a,
  averageRanks,
  pearson,
  solveLinearSystem,
  olsFit,
  olsResiduals,
  blockResample,
  BLOCK_LENGTH,
  spearman,
  SPEARMAN_MIN_N,
  partialSpearman,
  movingBlockBootstrap,
  permutationOneWay,
  onewayEffect,
  ONEWAY_MIN_N,
  circularLinear,
  circularFit,
  CIRCULAR_MIN_N,
  benjaminiHochberg,
} from '@tides/awareness-engine'
export type {
  SeededRng,
  PartialControl,
  BlockBootstrapResult,
  PairedStatistic,
  OneWayResult,
  OneWayEffect,
  CellSummary,
  CircularLinearResult,
  CircularFit,
  FdrItem,
  FdrResult,
} from '@tides/awareness-engine'
