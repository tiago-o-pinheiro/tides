export { dayKeyToEpochDay, epochDayToDayKey, isNextCalendarDay, dayOfYearAngle } from './local-day'
export { createSeededRng, fnv1a } from './stats/seeded-rng'
export type { SeededRng } from './stats/seeded-rng'
export { averageRanks, pearson } from './stats/ranks'
export { solveLinearSystem, olsFit, olsResiduals } from './stats/ols'
export { blockResample, blockResampleIndices, BLOCK_LENGTH } from './stats/block-resample'
export { spearman, SPEARMAN_MIN_N } from './stats/spearman'
export { partialSpearman } from './stats/partial-spearman'
export type { PartialControl } from './stats/partial-spearman'
export { spearmanBlockBootstrap } from './stats/spearman-block-bootstrap'
export { movingBlockBootstrap } from './stats/moving-block-bootstrap'
export type { BlockBootstrapResult, PairedStatistic } from './stats/moving-block-bootstrap'
export { permutationOneWay, onewayEffect, ONEWAY_MIN_N } from './stats/permutation-oneway'
export type { OneWayResult, OneWayEffect, CellSummary } from './stats/permutation-oneway'
export { circularLinear, circularFit, CIRCULAR_MIN_N, LUNAR_BLOCK_LENGTH } from './stats/circular-linear'
export type { CircularLinearResult, CircularFit } from './stats/circular-linear'
export { benjaminiHochberg } from './stats/bh-fdr'
export type { FdrItem, FdrResult } from './stats/bh-fdr'
export {
  lag1Autocorrelation,
  blockLengthForAutocorrelation,
  adaptiveBlockLength,
  labelPersistence,
  adaptiveBlockLengthForLabels,
} from './stats/block-resample'
export { wilsonInterval, mcnemarExactP, clusterBootstrapDifference } from './simulation/inference'
export type { Interval, PairedOutcome, ClusterBootstrapResult } from './simulation/inference'
export { gaussian, autocorrelatedMood, breakMoodWeatherLink } from './simulation/mood-series'
export type { NullMethod } from './simulation/mood-series'
export type {
  AwarenessEvent,
  SignalScale,
  SignalSpec,
  ConfidenceLevel,
  ConfidenceComponents,
  HeuristicConfidence,
  Confidence,
  LabelSignalSpec,
  LabelShiftDirection,
  LabelShiftStats,
  LabelShiftObservation,
  Theme,
  StatisticalConfidence,
  AssociationObservation,
  EvidenceRole,
  EvidenceRef,
  TimeSpan,
  ShiftDirection,
  ShiftStats,
  ShiftObservation,
  Observation,
  DetectorCost,
  ShiftWindows,
  AnalyzeInput,
  AnalyzeResult,
} from './types'
export { analyze } from './analyze'
export { detectShift } from './detectors/detect-shift'
export { selectSignalPoints } from './series/select-signal-points'
export type { SignalPoint } from './series/select-signal-points'
export { cliffsDelta } from './stats/cliffs-delta'
export { mean } from './stats/mean'
export { heuristicConfidence, meetsLevel } from './confidence/heuristic-confidence'
export { SHIFT_DEFAULTS, SHIFT_DETECTOR } from './shift-defaults'
export { detectAssociations } from './associations/detect-associations'
export { compareCandidateStrength } from './associations/compare-candidate-strength'
export type { RankedCandidate } from './associations/compare-candidate-strength'
export { clearsEffectFloor } from './associations/clears-effect-floor'
export type {
  AssociationTestKind,
  AssociationDirection,
  AssociationRow,
  AssociationTest,
  AssociationGates,
  DetectAssociationsInput,
} from './associations/types'
export { assessDayWindow } from './window/assess-day-window'
export type { DayWindowGates, DayWindowAssessment } from './window/assess-day-window'
export { tertileArmGap } from './leaning/tertile-arm-gap'
export type { TertileRow, TertileArmGapGates, TertileArmGap } from './leaning/tertile-arm-gap'
export { median } from './stats/median'
export { detectThemes } from './themes/detect-themes'
export { detectLabelShift } from './themes/detect-label-shift'
export { detectLabelAssociations } from './themes/detect-label-associations'
export { fisherExactOneSided, logFactorialTable } from './stats/fisher-exact'
export type { FisherTable, FisherTail } from './stats/fisher-exact'
export { HYPOTHESIS_DEFAULTS } from './hypotheses/hypothesis-defaults'
export { hypothesisKeyOf, hypothesisSubjectOf, hypothesisKindOf } from './hypotheses/hypothesis-key'
export { foldClaims } from './hypotheses/fold-claims'
export { stepSupport } from './hypotheses/step-support'
export type { StepSupportInput, StepSupportResult } from './hypotheses/step-support'
export { scoreHypothesis, statusOf } from './hypotheses/score-hypothesis'
export { applyClaims } from './hypotheses/apply-claims'
export { deriveHypotheses, sortHypotheses } from './hypotheses/derive-hypotheses'
export { removeEvidence } from './hypotheses/remove-evidence'
export { selectSurfaced } from './hypotheses/select-surfaced'
export type { SurfacingPolicy, SurfacedState, Surfaced } from './hypotheses/select-surfaced'
export { pickDaily } from './hypotheses/pick-daily'
export { selectResting } from './hypotheses/select-resting'
export type { CadencePolicy, OpportunityShow } from './hypotheses/select-resting'
export type {
  HypothesisKind,
  HypothesisStatus,
  ClaimVerdict,
  HypothesisClaim,
  UserVerdict,
  LogOddsComponents,
  LogOddsConfidence,
  WeightedEvidence,
  Hypothesis,
  DeriveHypothesesInput,
  DeriveHypothesesResult,
  RemoveEvidenceInput,
  RemoveEvidenceResult,
} from './hypotheses/types'
export type { AwarenessRepository } from './ports/awareness-repository'
export { newestWithin, findPrevious } from './history/newest-within'
export type { NewestWithinOptions } from './history/newest-within'
export { unanimousSide } from './history/unanimous-side'
export type { UnanimousSide } from './history/unanimous-side'
export { attachToInstants } from './history/attach-to-instants'
export type { AttachToInstantsOptions, InstantAttachment } from './history/attach-to-instants'
export { clusterByLabelOverlap } from './history/cluster-by-label-overlap'
export type { ClusterOptions, LabelCluster } from './history/cluster-by-label-overlap'
export { rankCategories } from './history/rank-categories'
export type { CategoryTally } from './history/rank-categories'
export { signalCoverage } from './signal-coverage/signal-coverage'
export { EVENT_KIND, dreamEvent, isAiEligible } from './events/event-kinds'
export type { SleepEvent, DreamEvent, EventKind } from './events/event-kinds'
