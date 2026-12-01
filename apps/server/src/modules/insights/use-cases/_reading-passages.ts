import { allShared, contentTokens } from '../../../services/ai/memory-attribution'
import type { AiMemoryOpenThread } from '../../../services/ai/parse-ai-json'
import { groupOpenThreads, type MemoryFactRecord } from './assemble-memory-context'
import { GENERIC_KEY_WORDS } from './_reading-generic-words'
import { PATTERN_WINDOW_DAYS } from './_daily-context'

const DAY_MS = 86_400_000

export const READING_ELIGIBLE_DAYS = PATTERN_WINDOW_DAYS
export const READING_PASSAGES_MAX = 2
export const ECHO_SENTENCE_REUSE_DAYS = 30
export const ECHO_WEEK_DAYS = 7
export const ECHO_WEEK_MAX = 4
export const PASSAGE_SENTENCES_MAX = 4
export const PASSAGE_CHARS_MAX = 400
export const PASSAGE_SENTENCE_MAX_CHARS = PASSAGE_CHARS_MAX

export type ReadingLabelRef = {
  id: string
  kind: string
  key: string
  display: string | null
  phrases: readonly string[]
}

export type ReadingCandidate = {
  id: string
  capturedAt: Date
  localDayKey: string | null
  reflection: string
  safetyFlag: boolean
  keywords: readonly string[]
  openThread: AiMemoryOpenThread | null
  labels: readonly ReadingLabelRef[]
}

export type PriorReadingRecord = {
  moodEntryId: string | null
  createdAt: Date
  echoSourceId: string | null
  echoText: string | null
}

export type SelectedPassage = {
  moodEntryId: string
  capturedAt: Date
  localDayKey: string
  sentences: string[]
}

export type PinnedThread = { sourceEntryId: string; label: string }

export type SelectEarlierPassagesInput = {
  today: {
    id: string
    localDayKey: string | null
    capturedAt: Date
    keywords: readonly string[]
    labels: readonly ReadingLabelRef[]
  }
  candidates: readonly ReadingCandidate[]
  priorReadings: readonly PriorReadingRecord[]
  pinnedThread?: PinnedThread | null
  purpose?: 'echo' | 'evidence'
  now: Date
}

const SENTENCE_END_RE = /[.!?…]+[»"”’')\]]*(?=\s|$)/gu

export const splitPassageSentences = (text: string): string[] =>
  text.split(/\r?\n+/u).flatMap((line) => {
    const sentences: string[] = []
    let start = 0
    for (const match of line.matchAll(SENTENCE_END_RE)) {
      const end = (match.index ?? 0) + match[0].length
      sentences.push(line.slice(start, end))
      start = end
    }
    sentences.push(line.slice(start))
    return sentences.map((sentence) => sentence.trim()).filter((sentence) => sentence.length > 0)
  })

const holdsLabel = (sentence: string, label: string): boolean => {
  const labelTokens = contentTokens(label)
  return labelTokens.length > 0 && allShared(labelTokens, contentTokens(sentence))
}

const fitsBudget = (picked: readonly string[], next: string): boolean =>
  picked.length < PASSAGE_SENTENCES_MAX &&
  picked.reduce((sum, sentence) => sum + sentence.length, 0) + next.length <= PASSAGE_CHARS_MAX

const sentencesAround = (sentences: readonly string[], anchor: number): string[] => {
  let first = anchor
  let last = anchor
  let growsForward = true
  let growsBackward = true
  while (growsForward || growsBackward) {
    if (growsForward) {
      const next = sentences[last + 1]
      if (next !== undefined && fitsBudget(sentences.slice(first, last + 1), next)) last += 1
      else growsForward = false
    }
    if (growsBackward) {
      const previous = sentences[first - 1]
      if (previous !== undefined && fitsBudget(sentences.slice(first, last + 1), previous)) first -= 1
      else growsBackward = false
    }
  }
  return sentences.slice(first, last + 1)
}

const normalizedQuote = (text: string): string => text.replace(/\s+/gu, ' ').trim()

export const offerableSentence = (sentence: string): string | null =>
  sentence.length <= PASSAGE_SENTENCE_MAX_CHARS ? sentence : null

const bestMatchingSentence = (sentences: readonly string[], words: ReadonlySet<string>): number => {
  let best = -1
  let bestShared = 0
  sentences.forEach((sentence, index) => {
    const shared = sharedCount(matchWordsOf([sentence]), words)
    if (shared > bestShared) {
      best = index
      bestShared = shared
    }
  })
  return best
}

export type PassageOptions = {
  words?: ReadonlySet<string>
  excluded?: ReadonlySet<string>
}

export const passageSentences = (
  reflection: string,
  anchorLabel: string | null,
  options: PassageOptions = {},
): string[] => {
  const sentences = splitPassageSentences(reflection)
    .map(offerableSentence)
    .filter((sentence): sentence is string => sentence !== null)
    .filter((sentence) => !options.excluded?.has(normalizedQuote(sentence)))
  if (sentences.length === 0) return []
  const labelAnchor = anchorLabel === null ? -1 : sentences.findIndex((sentence) => holdsLabel(sentence, anchorLabel))
  const anchor = labelAnchor !== -1 ? labelAnchor : bestMatchingSentence(sentences, options.words ?? new Set())
  if (anchor !== -1) return sentencesAround(sentences, anchor)
  const picked: string[] = []
  for (const sentence of sentences) {
    if (!fitsBudget(picked, sentence)) break
    picked.push(sentence)
  }
  return picked
}

export const echoCadenceAllows = (records: readonly PriorReadingRecord[], now: Date): boolean => {
  const weekStart = now.getTime() - ECHO_WEEK_DAYS * DAY_MS
  const echoesThisWeek = records.filter(
    (record) =>
      record.echoSourceId !== null &&
      record.createdAt.getTime() <= now.getTime() &&
      record.createdAt.getTime() >= weekStart,
  ).length
  return echoesThisWeek < ECHO_WEEK_MAX
}

export const recentlyQuotedSentences = (records: readonly PriorReadingRecord[], now: Date): Set<string> => {
  const since = now.getTime() - ECHO_SENTENCE_REUSE_DAYS * DAY_MS
  return new Set(
    records
      .filter((record) => record.createdAt.getTime() >= since && record.echoText !== null)
      .map((record) => normalizedQuote(record.echoText ?? '')),
  )
}

const MATCH_WORD_MIN_LENGTH = 3

const singularOf = (word: string): string => {
  if (word.length > 4 && word.endsWith('ies')) return `${word.slice(0, -3)}y`
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1)
  return word
}

const GENERIC_WORDS: ReadonlySet<string> = new Set(
  GENERIC_KEY_WORDS.flatMap((word) => contentTokens(word)).map(singularOf),
)

export const matchWordsOf = (phrases: readonly string[]): Set<string> =>
  new Set(
    phrases
      .flatMap((phrase) => contentTokens(phrase))
      .map(singularOf)
      .filter((word) => word.length >= MATCH_WORD_MIN_LENGTH && !GENERIC_WORDS.has(word)),
  )

const storedKeysOf = (candidate: ReadingCandidate): string[] =>
  candidate.openThread === null ? [...candidate.keywords] : [...candidate.keywords, candidate.openThread.label]

const sharedCount = (left: ReadonlySet<string>, right: ReadonlySet<string>): number =>
  [...left].filter((key) => right.has(key)).length

const MATCH_TIER = { resumed: 0, thread: 1, label: 2, keyword: 3 } as const
type MatchTier = keyof typeof MATCH_TIER

type RankedCandidate = {
  candidate: ReadingCandidate
  tier: MatchTier
  shared: number
  labelScore: number
  anchorLabel: string | null
  anchorWords: ReadonlySet<string>
}

const factOf = (candidate: ReadingCandidate): MemoryFactRecord => ({
  moodEntryId: candidate.id,
  capturedAt: candidate.capturedAt,
  keywords: [...candidate.keywords],
  moodSignal: null,
  themes: [],
  openThread: candidate.openThread,
})

type ThreadMatch = { shared: number; label: string }

const threadMatches = (
  candidates: readonly ReadingCandidate[],
  todayKeys: ReadonlySet<string>,
  now: Date,
): Map<string, ThreadMatch> => {
  const byId = new Map(candidates.map((candidate) => [candidate.id, candidate]))
  const matches = new Map<string, ThreadMatch>()
  for (const group of groupOpenThreads(candidates.map(factOf), now)) {
    const groupKeys = matchWordsOf(
      group.occurrenceEntryIds.flatMap((id) => {
        const member = byId.get(id)
        return member === undefined ? [] : storedKeysOf(member)
      }),
    )
    const shared = sharedCount(groupKeys, todayKeys)
    if (shared === 0) continue
    for (const id of group.occurrenceEntryIds) {
      const previous = matches.get(id)
      if (previous === undefined || previous.shared < shared) matches.set(id, { shared, label: group.label })
    }
  }
  return matches
}

const PERSON_OR_PLACE_WEIGHT = 2
const THEME_WEIGHT = 1

const labelWeight = (label: ReadingLabelRef): number =>
  label.kind === 'theme' ? THEME_WEIGHT : PERSON_OR_PLACE_WEIGHT

type LabelOverlap = { score: number; words: Set<string> }

const labelOverlap = (
  candidateLabels: readonly ReadingLabelRef[],
  todayLabelIds: ReadonlySet<string>,
  todayKeys: ReadonlySet<string>,
): LabelOverlap => {
  const overlap: LabelOverlap = { score: 0, words: new Set() }
  for (const label of candidateLabels) {
    const words = matchWordsOf(label.phrases)
    if (!todayLabelIds.has(label.id) && sharedCount(words, todayKeys) === 0) continue
    overlap.score += labelWeight(label)
    for (const word of words) overlap.words.add(word)
  }
  return overlap
}

const isEligible = (
  candidate: ReadingCandidate,
  today: SelectEarlierPassagesInput['today'],
  pinnedId: string | null,
): boolean => {
  const capturedBefore = candidate.capturedAt.getTime() < today.capturedAt.getTime()
  const withinWindow =
    candidate.id === pinnedId ||
    candidate.capturedAt.getTime() >= today.capturedAt.getTime() - READING_ELIGIBLE_DAYS * DAY_MS
  return (
    candidate.id !== today.id &&
    !candidate.safetyFlag &&
    candidate.reflection.trim().length > 0 &&
    (today.localDayKey === null || candidate.localDayKey !== today.localDayKey) &&
    capturedBefore &&
    withinWindow
  )
}

type RankingContext = {
  todayKeys: ReadonlySet<string>
  todayLabelIds: ReadonlySet<string>
  threads: ReadonlyMap<string, ThreadMatch>
  pinned: PinnedThread | null
}

const unionOf = (...sets: ReadonlySet<string>[]): Set<string> => new Set(sets.flatMap((set) => [...set]))

const rankCandidate = (candidate: ReadingCandidate, context: RankingContext): RankedCandidate | null => {
  const { todayKeys, todayLabelIds, threads, pinned } = context
  const keywordShared = sharedCount(matchWordsOf(storedKeysOf(candidate)), todayKeys)
  if (pinned !== null && candidate.id === pinned.sourceEntryId) {
    return {
      candidate,
      tier: 'resumed',
      shared: keywordShared,
      labelScore: 0,
      anchorLabel: null,
      anchorWords: unionOf(todayKeys, matchWordsOf([pinned.label])),
    }
  }
  const thread = threads.get(candidate.id)
  if (thread !== undefined) {
    return {
      candidate,
      tier: 'thread',
      shared: Math.max(thread.shared, keywordShared),
      labelScore: 0,
      anchorLabel: candidate.openThread?.label ?? thread.label,
      anchorWords: todayKeys,
    }
  }
  const overlap = labelOverlap(candidate.labels, todayLabelIds, todayKeys)
  if (overlap.score > 0) {
    return {
      candidate,
      tier: 'label',
      shared: keywordShared,
      labelScore: overlap.score,
      anchorLabel: candidate.openThread?.label ?? null,
      anchorWords: unionOf(todayKeys, overlap.words),
    }
  }
  if (keywordShared === 0) return null
  return {
    candidate,
    tier: 'keyword',
    shared: keywordShared,
    labelScore: 0,
    anchorLabel: candidate.openThread?.label ?? null,
    anchorWords: todayKeys,
  }
}

const byRank = (a: RankedCandidate, b: RankedCandidate): number =>
  MATCH_TIER[a.tier] - MATCH_TIER[b.tier] ||
  b.labelScore - a.labelScore ||
  b.shared - a.shared ||
  b.candidate.capturedAt.getTime() - a.candidate.capturedAt.getTime()

export const selectEarlierPassages = (input: SelectEarlierPassagesInput): SelectedPassage[] => {
  const pinned = input.pinnedThread ?? null
  const todayKeys = matchWordsOf(input.today.keywords)
  const todayLabelIds = new Set(input.today.labels.map((label) => label.id))
  if (todayKeys.size === 0 && todayLabelIds.size === 0 && pinned === null) return []
  const displaysEcho = (input.purpose ?? 'echo') === 'echo'
  const cadenceOpen = !displaysEcho || echoCadenceAllows(input.priorReadings, input.now)
  if (!cadenceOpen && pinned === null) return []

  const excluded = displaysEcho ? recentlyQuotedSentences(input.priorReadings, input.now) : new Set<string>()
  const eligible = input.candidates.filter((candidate) => isEligible(candidate, input.today, pinned?.sourceEntryId ?? null))
  const context: RankingContext = {
    todayKeys,
    todayLabelIds,
    threads: threadMatches(eligible, todayKeys, input.now),
    pinned,
  }

  const selected: SelectedPassage[] = []
  const ranked = eligible
    .map((candidate) => rankCandidate(candidate, context))
    .filter((entry): entry is RankedCandidate => entry !== null && (cadenceOpen || entry.tier === 'resumed'))
    .sort(byRank)
  for (const { candidate, anchorLabel, anchorWords } of ranked) {
    if (selected.length >= READING_PASSAGES_MAX) break
    const sentences = passageSentences(candidate.reflection, anchorLabel, { words: anchorWords, excluded })
    if (sentences.length === 0) continue
    selected.push({
      moodEntryId: candidate.id,
      capturedAt: candidate.capturedAt,
      localDayKey: candidate.localDayKey ?? candidate.capturedAt.toISOString().slice(0, 10),
      sentences,
    })
  }
  return selected
}
