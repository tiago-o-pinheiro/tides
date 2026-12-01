import type { FastifyBaseLogger } from 'fastify'
import { contentTokens } from './memory-attribution'

// The persistence path screens openThread and keywords for a borrowed
// injected label (screen-borrowed-thread.ts, screen-borrowed-keywords.ts).
// Neither watches the field the reader actually sees: the title/body prose
// itself, which the 2026-08-21 sweep found copying an injected thread label
// verbatim on the arm with the memory block enabled. That discipline holds
// today at n=216 on gpt-4o-mini purely on prompt language — a model bump
// could silently reopen it. This is telemetry for that, not a screen: like
// scan-register-violations.ts, it never blocks or edits the insight, only
// logs after it already shipped.

export type BorrowedProseMatch = {
  label: string
}

export type ScanBorrowedProseInput = {
  title: string
  body: string
  threadPhrases: readonly string[]
}

const MIN_LABEL_CONTENT_TOKENS = 2

const DIACRITICS_RE = /\p{M}/gu
const NON_WORD_RE = /[^\p{L}\p{N}]+/gu

const normalizeForMatch = (text: string): string =>
  text
    .normalize('NFD')
    .replace(DIACRITICS_RE, '')
    .toLowerCase()
    .replace(NON_WORD_RE, ' ')
    .trim()
    .replace(/\s+/g, ' ')

// renderedThreadPhrases interleaves [label, feeling, label, feeling, ...] per
// thread -- even indices only. The feeling half is a single common emotion
// word (see screen-borrowed-thread.ts) and would false-fire on any entry that
// happens to feel the same way; it is never checked here.
const labelsOnly = (threadPhrases: readonly string[]): readonly string[] =>
  threadPhrases.filter((_, index) => index % 2 === 0)

export const scanBorrowedProse = (
  input: ScanBorrowedProseInput,
): readonly BorrowedProseMatch[] => {
  if (input.threadPhrases.length === 0) return []

  const haystack = normalizeForMatch(`${input.title} ${input.body}`)
  if (haystack.length === 0) return []

  return labelsOnly(input.threadPhrases).flatMap((label) => {
    if (contentTokens(label).length < MIN_LABEL_CONTENT_TOKENS) return []
    const normalizedLabel = normalizeForMatch(label)
    return normalizedLabel.length > 0 && haystack.includes(normalizedLabel)
      ? [{ label }]
      : []
  })
}

// Guarded so a detector bug can never break dispatch: this runs after the
// insight is already persisted, on the same fire-and-forget path as
// logRegisterViolations, and the insight ships either way.
export const logBorrowedProse = (
  input: ScanBorrowedProseInput & {
    surface: 'daily'
    moodEntryId: string
    log?: FastifyBaseLogger | undefined
  },
): readonly BorrowedProseMatch[] => {
  try {
    const matches = scanBorrowedProse(input)
    if (matches.length > 0) {
      input.log?.warn(
        {
          event: 'ai.memory.borrowed_prose',
          surface: input.surface,
          moodEntryId: input.moodEntryId,
          matchCount: matches.length,
        },
        'Insight prose echoed an injected thread label verbatim; the insight ships unchanged',
      )
    }
    return matches
  } catch (err) {
    input.log?.warn({ err }, '[ai:dispatch] borrowed prose scan failed')
    return []
  }
}
