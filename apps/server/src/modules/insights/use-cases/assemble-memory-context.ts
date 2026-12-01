import { clusterByLabelOverlap } from '@tides/awareness-engine'
import type { AiMemoryOpenThread } from '../../../services/ai/parse-ai-json'
import { UserMemoryFactRepository } from '../repositories/user-memory-fact.repository'

export const MEMORY_WINDOW_DAYS = 30
export const MEMORY_FETCH_DAYS = 35
const MEMORY_FETCH_LIMIT = 60
const MEMORY_THREADS_MAX = 2
const DAY_MS = 24 * 60 * 60 * 1000

export type MemoryFactRecord = {
  moodEntryId: string
  capturedAt: Date
  keywords: string[]
  moodSignal: string | null
  themes: string[]
  openThread: AiMemoryOpenThread | null
}

export type MemoryOpenThread = {
  label: string
  feeling: string
  ageInDays: number
  occurrenceCount: number
}

export type MemoryContext = {
  openThreads: MemoryOpenThread[]
}

const readStringArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []

const readOpenThread = (value: unknown): AiMemoryOpenThread | null => {
  if (value === null || typeof value !== 'object') return null
  const obj = value as { label?: unknown; feeling?: unknown }
  if (typeof obj.label !== 'string' || typeof obj.feeling !== 'string') return null
  return { label: obj.label, feeling: obj.feeling }
}

const readCapturedAt = (value: unknown): Date | null => {
  const date = value instanceof Date ? value : typeof value === 'string' ? new Date(value) : null
  return date !== null && !Number.isNaN(date.getTime()) ? date : null
}

export const readFactRow = (row: unknown): MemoryFactRecord | null => {
  if (row === null || typeof row !== 'object') return null
  const obj = row as Record<string, unknown>

  const moodEntryId = obj['moodEntryId']
  if (typeof moodEntryId !== 'string') return null

  const moodEntry = obj['moodEntry']
  const capturedAt = readCapturedAt(
    moodEntry !== null && typeof moodEntry === 'object'
      ? (moodEntry as Record<string, unknown>)['capturedAt']
      : undefined,
  )
  if (capturedAt === null) return null

  return {
    moodEntryId,
    capturedAt,
    keywords: readStringArray(obj['keywords']),
    moodSignal: typeof obj['moodSignal'] === 'string' ? obj['moodSignal'] : null,
    themes: readStringArray(obj['themes']),
    openThread: readOpenThread(obj['openThread']),
  }
}

const ageInDaysFrom = (now: Date, capturedAt: Date): number =>
  Math.max(0, Math.floor((now.getTime() - capturedAt.getTime()) / DAY_MS))

// Thread identity runs on shared EN keywords only — themes never establish
// identity (memory-vocabularies.md §7, ruling 2). Light, deterministic
// normalization before comparison: case-fold, strip punctuation, collapse
// whitespace, fold a single trailing "s" (a dumb plural fold — "nightmares"
// / "nightmare", not full stemming). Exact-after-normalization match only,
// never fuzzy.
const KEYWORD_PUNCTUATION_RE = /[^\p{L}\p{N}\s]/gu

export const normalizeKeywordForThreadMatch = (keyword: string): string => {
  const stripped = keyword
    .toLowerCase()
    .replace(KEYWORD_PUNCTUATION_RE, '')
    .replace(/\s+/g, ' ')
    .trim()
  return stripped.length > 1 && stripped.endsWith('s') ? stripped.slice(0, -1) : stripped
}

type ThreadFact = MemoryFactRecord & { openThread: AiMemoryOpenThread }

export type MemoryThreadGroup = {
  threadKey: string
  label: string
  feeling: string
  earliestAgeInDays: number
  mostRecentAgeInDays: number
  occurrenceCount: number
  occurrenceEntryIds: string[]
}

// A single greedy pass, oldest -> newest, no transitive closure: each fact
// joins at most one EXISTING group (the one it shares the most normalized
// keywords with, ties broken toward the group whose latest fact is most
// recent) or starts a new one. Two existing multi-fact groups are never
// merged into each other after the fact — that structural constraint is what
// keeps a bridging fact (one that shares a keyword with each of two otherwise
// unrelated groups) from silently unifying them.
//
// Returns EVERY group, sorted newest-occurrence-first — computeOpenThreads and
// the thread-card selector both read from this single grouping, so the woven
// sentence and the card can never disagree about what a thread is.
export const groupOpenThreads = (
  facts: readonly MemoryFactRecord[],
  now: Date,
): MemoryThreadGroup[] => {
  const threadFacts = facts.filter((fact): fact is ThreadFact => fact.openThread !== null)

  const groups = clusterByLabelOverlap(threadFacts, {
    timeOf: (fact) => fact.capturedAt.getTime(),
    labelsOf: (fact) => fact.keywords.map(normalizeKeywordForThreadMatch).filter((k) => k.length > 0),
  })

  return groups.map(({ members }) => {
    const earliest = members[0]!
    const mostRecent = members[members.length - 1]!

    return {
      threadKey: earliest.moodEntryId,
      label: mostRecent.openThread.label,
      feeling: mostRecent.openThread.feeling,
      earliestAgeInDays: Math.max(1, ageInDaysFrom(now, earliest.capturedAt)),
      mostRecentAgeInDays: Math.max(1, ageInDaysFrom(now, mostRecent.capturedAt)),
      occurrenceCount: members.length,
      occurrenceEntryIds: members
        .slice()
        .reverse()
        .map((f) => f.moodEntryId),
    }
  })
}

export const computeOpenThreads = (
  facts: readonly MemoryFactRecord[],
  now: Date,
): MemoryOpenThread[] =>
  groupOpenThreads(facts, now)
    .slice(0, MEMORY_THREADS_MAX)
    .map((group) => ({
      label: group.label,
      feeling: group.feeling,
      ageInDays: group.earliestAgeInDays,
      occurrenceCount: group.occurrenceCount,
    }))

// The user-language material renderMemoryContext puts in front of the model,
// for screen-borrowed-keywords.ts to recognise coming back out in the
// extraction. Same slice as the render above, so the two cannot drift.
export const renderedThreadPhrases = (context: MemoryContext): string[] =>
  context.openThreads
    .slice(0, MEMORY_THREADS_MAX)
    .flatMap((thread) => [thread.label, thread.feeling])

export type AssembleMemoryContextOptions = {
  excludeMoodEntryId?: string
}

export const assembleMemoryContext = async (
  userId: string,
  now: Date = new Date(),
  options?: AssembleMemoryContextOptions,
): Promise<MemoryContext> => {
  const empty: MemoryContext = { openThreads: [] }

  try {
    const factsSince = new Date(now.getTime() - MEMORY_FETCH_DAYS * DAY_MS)
    const factRows = await new UserMemoryFactRepository().recentForUser(userId, factsSince, MEMORY_FETCH_LIMIT)

    const windowStart = now.getTime() - MEMORY_WINDOW_DAYS * DAY_MS
    const excludeMoodEntryId = options?.excludeMoodEntryId
    const facts = factRows
      .map(readFactRow)
      .filter((fact): fact is MemoryFactRecord => fact !== null)
      .filter((fact) => fact.capturedAt.getTime() >= windowStart)
      .filter((fact) => fact.capturedAt.getTime() <= now.getTime())
      .filter((fact) => fact.moodEntryId !== excludeMoodEntryId)

    return { openThreads: computeOpenThreads(facts, now) }
  } catch {
    return empty
  }
}
