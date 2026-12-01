import type { AiMemoryBlock } from '../services/ai/parse-ai-json'
import {
  buildExtractionPrompt,
  buildExtractionSystemMessage,
  writtenInFrom,
  type ExtractionPromptInput,
} from '../services/ai/build-extraction-prompt'
import { RateLimitedError } from '../services/ai/errors'
import { factForEntry, screenedMemoryFact } from '../modules/insights/use-cases/_memory-fact'
import { readReflectionLens } from '../services/ai/reflection-lens'
import {
  emptySummary,
  estimatedCostUsd,
  fieldChanges,
  isSelected,
  readStoredFact,
  skipReasonFor,
  themeSetKey,
  type FactFields,
  type ReextractCandidate,
  type ReextractSummary,
} from './reextract-memory-facts-logic'

export type ReextractRow = {
  id: string
  userId: string
  moodEntryId: string
  capturedAt: Date
  keywords: unknown
  moodSignal: string | null
  themes: unknown
  openThread: unknown
  lens: string | null
  userLanguage: string
  userEmail?: string | null
  aiReflectionsEnabled: boolean
  descriptor: string
  intensity: number
  reflection: string
  safetyFlag: boolean
}

export type ExtractionUsage = { promptTokens: number; completionTokens: number }

export type ReextractDeps = {
  loadRows: () => Promise<ReextractRow[]>
  recheck: (row: ReextractRow) => Promise<ReextractCandidate | null>
  extract: (input: ExtractionPromptInput, onUsage: (usage: ExtractionUsage) => void) => Promise<AiMemoryBlock | null>
  writeFact: (id: string, fields: FactFields, moodEntryId: string) => Promise<number>
  entryLabelsFor?: (row: ReextractRow) => Promise<{ knownNames: readonly string[] } | null>
  previewThemesWithoutRemoved?: (moodEntryId: string, themes: readonly string[]) => Promise<string[]>
  recordLabels?: (row: ReextractRow, block: AiMemoryBlock) => Promise<void>
}

export type ReextractRunOptions = {
  apply: boolean
  concurrency: number
  model: string
  maxSpendUsd: number
  since: Date
}

const CHARS_PER_TOKEN_UPPER_BOUND = 3
const COMPLETION_TOKENS_UPPER_BOUND = 300

type RowOutcome =
  | { kind: 'skipped-ai-reflections-off' | 'skipped-safety-flag' | 'vanished' | 'not-reached' }
  | { kind: 'would-extract'; estimatedUsd: number }
  | { kind: 'failed' | 'no-fact'; before: FactFields }
  | { kind: 'extracted'; before: FactFields; after: FactFields; extractedThemes: string[]; labelled: AiMemoryBlock | null }

type RunState = {
  usage: ExtractionUsage
  rateLimited: boolean
  apply: boolean
  model: string
  maxSpendUsd: number
  unmeteredUsd: number
  reservedUsd: number
  capReached: boolean
}

const spentUsd = (state: RunState): number =>
  (estimatedCostUsd(state.model, state.usage.promptTokens, state.usage.completionTokens) ?? 0) + state.unmeteredUsd

const promptOf = (row: ReextractRow, entryLabels: { knownNames: readonly string[] } | null): ExtractionPromptInput => ({
  descriptor: row.descriptor,
  intensity: row.intensity,
  reflection: row.reflection,
  writtenIn: writtenInFrom(row.userLanguage),
  ...(entryLabels ? { entryLabels } : {}),
})

const estimatedCallUsd = (input: ExtractionPromptInput, model: string): number => {
  const characters = buildExtractionSystemMessage(input.entryLabels !== undefined).length + buildExtractionPrompt(input).length
  return estimatedCostUsd(model, Math.ceil(characters / CHARS_PER_TOKEN_UPPER_BOUND), COMPLETION_TOKENS_UPPER_BOUND) ?? 0
}

const skippedOutcome = (candidate: ReextractCandidate): RowOutcome | null => {
  const skip = skipReasonFor(candidate)
  if (skip === 'ai-reflections-off') return { kind: 'skipped-ai-reflections-off' }
  if (skip === 'safety-flag') return { kind: 'skipped-safety-flag' }
  return null
}

const reextractRow = async (row: ReextractRow, deps: ReextractDeps, state: RunState): Promise<RowOutcome> => {
  if (state.rateLimited || state.capReached) return { kind: 'not-reached' }

  const loaded = skippedOutcome({ aiReflectionsEnabled: row.aiReflectionsEnabled, safetyFlag: row.safetyFlag })
  if (loaded !== null) return loaded

  const current = await deps.recheck(row)
  if (current === null) return { kind: 'vanished' }
  const rechecked = skippedOutcome(current)
  if (rechecked !== null) return rechecked

  if (!state.apply) {
    return { kind: 'would-extract', estimatedUsd: estimatedCallUsd(promptOf(row, { knownNames: [] }), state.model) }
  }
  const before = readStoredFact(row)
  const entryLabels = row.reflection.trim().length > 0 ? ((await deps.entryLabelsFor?.(row)) ?? null) : null
  const input = promptOf(row, entryLabels)
  const estimatedUsd = estimatedCallUsd(input, state.model)
  if (state.capReached || spentUsd(state) + state.reservedUsd + estimatedUsd > state.maxSpendUsd) {
    state.capReached = true
    return { kind: 'not-reached' }
  }
  state.reservedUsd += estimatedUsd
  let reported = false
  let block: AiMemoryBlock | null
  try {
    block = await deps.extract(input, (callUsage) => {
      reported = true
      state.usage.promptTokens += callUsage.promptTokens
      state.usage.completionTokens += callUsage.completionTokens
    })
  } catch (error) {
    if (error instanceof RateLimitedError) {
      state.rateLimited = true
      return { kind: 'not-reached' }
    }
    return { kind: 'failed', before }
  } finally {
    state.reservedUsd -= estimatedUsd
  }
  if (block !== null && !reported) state.unmeteredUsd += estimatedUsd
  if (block === null) return { kind: 'failed', before }

  const fact = factForEntry(
    screenedMemoryFact({
      userId: row.userId,
      moodEntryId: row.moodEntryId,
      descriptor: row.descriptor,
      reflection: row.reflection,
      injectedPhrases: [],
      memory: block,
      lens: readReflectionLens(row.lens),
    }),
    row.reflection.trim().length > 0,
  )
  if (fact === null) return { kind: 'no-fact', before }

  const themes = deps.previewThemesWithoutRemoved
    ? await deps.previewThemesWithoutRemoved(row.moodEntryId, fact.themes)
    : fact.themes

  return {
    kind: 'extracted',
    before,
    after: { keywords: fact.keywords, moodSignal: fact.moodSignal, themes, openThread: fact.openThread },
    extractedThemes: fact.themes,
    labelled: entryLabels ? block : null,
  }
}

const runPool = async <T, R>(items: readonly T[], limit: number, work: (item: T) => Promise<R>): Promise<R[]> => {
  const results: R[] = new Array(items.length)
  let next = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next
      next += 1
      results[index] = await work(items[index] as T)
    }
  })
  await Promise.all(workers)
  return results
}

const hasAnyChange = (before: FactFields, after: FactFields): boolean =>
  Object.values(fieldChanges(before, after)).some(Boolean)

const countExtracted = (summary: ReextractSummary, before: FactFields, after: FactFields): void => {
  summary.extracted += 1
  const changes = fieldChanges(before, after)
  if (!hasAnyChange(before, after)) summary.unchanged += 1
  for (const field of Object.keys(changes) as Array<keyof FactFields>) {
    if (changes[field]) summary.changed[field] += 1
  }
}

const countShape = (
  summary: ReextractSummary,
  before: FactFields,
  after: FactFields,
  themeSets: { before: Set<string>; after: Set<string> },
): void => {
  themeSets.before.add(themeSetKey(before.themes))
  themeSets.after.add(themeSetKey(after.themes))
  if (before.openThread !== null) summary.openThreadsBefore += 1
  if (after.openThread !== null) summary.openThreadsAfter += 1
  if (before.moodSignal === 'steady-and-quiet') summary.steadyAndQuietBefore += 1
  if (after.moodSignal === 'steady-and-quiet') summary.steadyAndQuietAfter += 1
}

export const reextractMemoryFacts = async (
  deps: ReextractDeps,
  options: ReextractRunOptions,
): Promise<ReextractSummary> => {
  if (estimatedCostUsd(options.model, 0, 0) === null) {
    throw new Error(`No price on file for ${options.model}; the spend cap cannot be enforced`)
  }
  const summary = emptySummary()
  const state: RunState = {
    usage: { promptTokens: 0, completionTokens: 0 },
    rateLimited: false,
    apply: options.apply,
    model: options.model,
    maxSpendUsd: options.maxSpendUsd,
    unmeteredUsd: 0,
    reservedUsd: 0,
    capReached: false,
  }
  const loaded = await deps.loadRows()
  const rows = loaded.filter((row) => isSelected(row, options.since))
  summary.outsideSelection = loaded.length - rows.length
  summary.rows = rows.length

  const outcomes = await runPool(rows, options.concurrency, (row) => reextractRow(row, deps, state))
  summary.abortedOnRateLimit = state.rateLimited
  summary.stoppedOnSpendCap = state.capReached
  summary.spentUsd = spentUsd(state)
  summary.promptTokens = state.usage.promptTokens
  summary.completionTokens = state.usage.completionTokens

  const themeSets = { before: new Set<string>(), after: new Set<string>() }
  const pendingWrites: Array<{ id: string; moodEntryId: string; after: FactFields; extractedThemes: string[] }> = []
  const pendingLabels: Array<{ row: ReextractRow; block: AiMemoryBlock }> = []
  for (const [index, outcome] of outcomes.entries()) {
    switch (outcome.kind) {
      case 'skipped-ai-reflections-off':
        summary.skippedAiReflectionsOff += 1
        continue
      case 'skipped-safety-flag':
        summary.skippedSafetyFlag += 1
        continue
      case 'vanished':
        summary.vanished += 1
        continue
      case 'not-reached':
        summary.notReached += 1
        continue
      case 'would-extract':
        summary.wouldExtract += 1
        summary.dryRunEstimateUsd += outcome.estimatedUsd
        continue
      case 'failed':
        summary.failed += 1
        countShape(summary, outcome.before, outcome.before, themeSets)
        continue
      case 'no-fact':
        summary.noFact += 1
        countShape(summary, outcome.before, outcome.before, themeSets)
        continue
      case 'extracted':
        countExtracted(summary, outcome.before, outcome.after)
        countShape(summary, outcome.before, outcome.after, themeSets)
        if (hasAnyChange(outcome.before, outcome.after)) {
          pendingWrites.push({
            id: (rows[index] as ReextractRow).id,
            moodEntryId: (rows[index] as ReextractRow).moodEntryId,
            after: outcome.after,
            extractedThemes: outcome.extractedThemes,
          })
        }
        if (outcome.labelled !== null) pendingLabels.push({ row: rows[index] as ReextractRow, block: outcome.labelled })
    }
  }
  summary.distinctThemeSetsBefore = themeSets.before.size
  summary.distinctThemeSetsAfter = themeSets.after.size
  summary.writes = pendingWrites.length

  if (!options.apply || state.rateLimited) return summary

  for (const write of pendingWrites) {
    const updated = await deps.writeFact(write.id, { ...write.after, themes: write.extractedThemes }, write.moodEntryId)
    if (updated === 0) summary.vanished += 1
    else summary.written += 1
  }
  for (const labels of pendingLabels) await deps.recordLabels?.(labels.row, labels.block)
  return summary
}
