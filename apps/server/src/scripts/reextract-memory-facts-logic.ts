import type { AiMemoryOpenThread } from '../services/ai/parse-ai-json'

export const REEXTRACT_RUN_ID_PREFIX = 'reextract-memory-facts-'
export const REEXTRACT_DEFAULT_CONCURRENCY = 3
export const REEXTRACT_MAX_CONCURRENCY = 6
export const REEXTRACT_DEFAULT_WINDOW_DAYS = 90
export const REEXTRACT_DEFAULT_MAX_SPEND_USD = 10
export const REEXTRACT_ACTIVE_WITHIN_DAYS = 5
const DAY_MS = 86_400_000

export type ReextractOptions = {
  apply: boolean
  force: boolean
  concurrency: number
  windowDays: number
  maxSpendUsd: number
  runId: string
}

export const freshRunId = (now: Date): string => `${REEXTRACT_RUN_ID_PREFIX}${now.toISOString()}`

const numberFlag = (argv: readonly string[], name: string): number => {
  const arg = argv.find((candidate) => candidate.startsWith(`${name}=`))
  return arg ? Number.parseFloat(arg.slice(name.length + 1)) : Number.NaN
}

export const parseReextractArgs = (argv: readonly string[], now: Date = new Date()): ReextractOptions => {
  const parsedConcurrency = numberFlag(argv, '--concurrency')
  const concurrency = Number.isFinite(parsedConcurrency)
    ? Math.min(REEXTRACT_MAX_CONCURRENCY, Math.max(1, Math.trunc(parsedConcurrency)))
    : REEXTRACT_DEFAULT_CONCURRENCY
  const parsedDays = numberFlag(argv, '--days')
  const parsedSpend = numberFlag(argv, '--max-spend')
  const runIdArg = argv.find((arg) => arg.startsWith('--run-id='))
  return {
    apply: argv.includes('--apply'),
    force: argv.includes('--force'),
    concurrency,
    windowDays: Number.isFinite(parsedDays) && parsedDays > 0 ? parsedDays : REEXTRACT_DEFAULT_WINDOW_DAYS,
    maxSpendUsd: Number.isFinite(parsedSpend) && parsedSpend > 0 ? parsedSpend : REEXTRACT_DEFAULT_MAX_SPEND_USD,
    runId: runIdArg && runIdArg.length > '--run-id='.length ? runIdArg.slice('--run-id='.length) : freshRunId(now),
  }
}

export const windowStart = (now: Date, windowDays: number): Date => new Date(now.getTime() - windowDays * DAY_MS)

export const activeSince = (now: Date): Date => windowStart(now, REEXTRACT_ACTIVE_WITHIN_DAYS)

export type WrittenEntry = { userId: string; capturedAt: Date; reflection: string }

export const activeUserIds = (entries: readonly WrittenEntry[], now: Date): Set<string> => {
  const since = activeSince(now)
  return new Set(
    entries
      .filter((entry) => entry.capturedAt.getTime() >= since.getTime() && entry.reflection.trim().length > 0)
      .map((entry) => entry.userId),
  )
}

export type SelectableEntry = { capturedAt: Date; reflection: string }

export const isSelected = (entry: SelectableEntry, since: Date): boolean =>
  entry.capturedAt.getTime() >= since.getTime() && entry.reflection.trim().length > 0

export type FactFields = {
  keywords: string[]
  moodSignal: string | null
  themes: string[]
  openThread: AiMemoryOpenThread | null
}

const readStringArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []

const readOpenThread = (value: unknown): AiMemoryOpenThread | null => {
  if (value === null || typeof value !== 'object') return null
  const thread = value as { label?: unknown; feeling?: unknown }
  return typeof thread.label === 'string' && typeof thread.feeling === 'string'
    ? { label: thread.label, feeling: thread.feeling }
    : null
}

export const readStoredFact = (row: {
  keywords: unknown
  moodSignal: string | null
  themes: unknown
  openThread: unknown
}): FactFields => ({
  keywords: readStringArray(row.keywords),
  moodSignal: row.moodSignal,
  themes: readStringArray(row.themes),
  openThread: readOpenThread(row.openThread),
})

export type FieldChanges = Record<keyof FactFields, boolean>

const sameSet = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && [...a].sort().join('\u0000') === [...b].sort().join('\u0000')

export const fieldChanges = (before: FactFields, after: FactFields): FieldChanges => ({
  keywords: !sameSet(before.keywords, after.keywords),
  moodSignal: before.moodSignal !== after.moodSignal,
  themes: !sameSet(before.themes, after.themes),
  openThread:
    before.openThread?.label !== after.openThread?.label ||
    before.openThread?.feeling !== after.openThread?.feeling,
})

export type SkipReason = 'ai-reflections-off' | 'safety-flag'

export type ReextractCandidate = {
  aiReflectionsEnabled: boolean
  safetyFlag: boolean
}

export const skipReasonFor = (candidate: ReextractCandidate): SkipReason | null => {
  if (!candidate.aiReflectionsEnabled) return 'ai-reflections-off'
  if (candidate.safetyFlag) return 'safety-flag'
  return null
}

export type ReextractSummary = {
  rows: number
  skippedAiReflectionsOff: number
  skippedSafetyFlag: number
  vanished: number
  notReached: number
  abortedOnRateLimit: boolean
  stoppedOnSpendCap: boolean
  outsideSelection: number
  wouldExtract: number
  dryRunEstimateUsd: number
  spentUsd: number
  extracted: number
  failed: number
  noFact: number
  unchanged: number
  changed: Record<keyof FactFields, number>
  writes: number
  written: number
  openThreadsBefore: number
  openThreadsAfter: number
  distinctThemeSetsBefore: number
  distinctThemeSetsAfter: number
  steadyAndQuietBefore: number
  steadyAndQuietAfter: number
  promptTokens: number
  completionTokens: number
}

export const emptySummary = (): ReextractSummary => ({
  rows: 0,
  skippedAiReflectionsOff: 0,
  skippedSafetyFlag: 0,
  vanished: 0,
  notReached: 0,
  abortedOnRateLimit: false,
  stoppedOnSpendCap: false,
  outsideSelection: 0,
  wouldExtract: 0,
  dryRunEstimateUsd: 0,
  spentUsd: 0,
  extracted: 0,
  failed: 0,
  noFact: 0,
  unchanged: 0,
  changed: { keywords: 0, moodSignal: 0, themes: 0, openThread: 0 },
  writes: 0,
  written: 0,
  openThreadsBefore: 0,
  openThreadsAfter: 0,
  distinctThemeSetsBefore: 0,
  distinctThemeSetsAfter: 0,
  steadyAndQuietBefore: 0,
  steadyAndQuietAfter: 0,
  promptTokens: 0,
  completionTokens: 0,
})

export const themeSetKey = (themes: readonly string[]): string => [...themes].sort().join(',')

const PRICE_PER_MILLION_TOKENS: Record<string, { input: number; output: number }> = {
  'gpt-4o-mini': { input: 0.15, output: 0.6 },
  'gpt-4.1-mini': { input: 0.4, output: 1.6 },
}

export const estimatedCostUsd = (model: string, promptTokens: number, completionTokens: number): number | null => {
  const price = PRICE_PER_MILLION_TOKENS[model]
  if (!price) return null
  return (promptTokens * price.input + completionTokens * price.output) / 1_000_000
}

export const formatSummary = (summary: ReextractSummary, model: string, apply: boolean, maxSpendUsd: number): string[] => {
  const cost = estimatedCostUsd(model, summary.promptTokens, summary.completionTokens)
  const lines = [
    apply ? 'Mode: APPLY (rows were updated in place)' : 'Mode: dry run (nothing written; pass --apply to write)',
    `Model: ${model}`,
    `Selected: ${summary.rows} entries (${summary.outsideSelection} more outside the window or without words)`,
    `  skipped, AI reflections off now: ${summary.skippedAiReflectionsOff}`,
    `  skipped, safety-flagged entry:   ${summary.skippedSafetyFlag}`,
    `  gone before extract or write:    ${summary.vanished}`,
    `  extracted: ${summary.extracted}   failed: ${summary.failed}   no fact returned: ${summary.noFact} (failed and no-fact rows are left as they are)`,
    `  unchanged: ${summary.unchanged}   ${apply ? `written: ${summary.written} of ${summary.writes}` : `would write: ${summary.writes}`}`,
    'Field-level changes (rows whose field would differ):',
    `  keywords: ${summary.changed.keywords}   moodSignal: ${summary.changed.moodSignal}   themes: ${summary.changed.themes}   openThread: ${summary.changed.openThread}`,
    `Open threads:            ${summary.openThreadsBefore} -> ${summary.openThreadsAfter}`,
    `Distinct theme sets:     ${summary.distinctThemeSetsBefore} -> ${summary.distinctThemeSetsAfter}`,
    `steady-and-quiet rows:   ${summary.steadyAndQuietBefore} -> ${summary.steadyAndQuietAfter}`,
    `Tokens: ${summary.promptTokens} in / ${summary.completionTokens} out` +
      (cost === null ? ' (no price on file for this model)' : `, about $${cost.toFixed(4)} spent by this run`),
  ]
  if (apply) lines.push(`Spent: $${summary.spentUsd.toFixed(4)} of a $${maxSpendUsd.toFixed(2)} cap`)
  else {
    lines.push(
      `Would extract: ${summary.wouldExtract} entries, no model call made`,
      `Estimated spend of --apply: about $${summary.dryRunEstimateUsd.toFixed(4)} (${summary.wouldExtract} extraction calls), cap $${maxSpendUsd.toFixed(2)}`,
    )
  }
  if (summary.stoppedOnSpendCap) {
    lines.push(`STOPPED at the $${maxSpendUsd.toFixed(2)} spend cap: ${summary.notReached} entries not reached; extracted rows were written, run not marked complete`)
  }
  if (summary.abortedOnRateLimit) {
    lines.push(`ABORTED on a rate limit: ${summary.notReached} rows not reached, nothing written, run not marked complete`)
  }
  return lines
}
