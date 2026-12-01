import type { FastifyBaseLogger } from 'fastify'
import { anyShared, contentTokens } from './memory-attribution'

// The daily call carries the memory block and the entry in one prompt, and the
// 2026-08-21 sweep caught keywords crossing between them: a bookshelf entry
// persisted "trabajo" and "tristeza" (es) and "demissão" (pt-br), all lifted
// from the injected thread label and its feeling word. That is not a weak line
// — the keyword is persisted, it drives thread identity in groupOpenThreads,
// and the label it pulls forward is handed back to the reader as their own
// words. A prompt instruction cannot guarantee this, so the persistence path
// screens it.
//
// The test is attribution, not grounding. Asking only "is this keyword in the
// entry?" would drop every keyword on a non-English entry the moment the model
// obeys §10.2 and writes them in English, so a keyword is refused only when it
// is traceable to the injected thread phrases AND absent from the entry.
// Recurring keys are deliberately not a source: they are English keys and the
// keywords are meant to be English, so overlap there discriminates nothing and
// would starve exactly the keywords that recur.

export type BorrowedKeywordInput = {
  keywords: readonly string[]
  entryText: string
  injectedPhrases: readonly string[]
}

export type ScreenedKeywords = {
  kept: string[]
  borrowed: string[]
}

export const findBorrowedKeywords = (input: BorrowedKeywordInput): ScreenedKeywords => {
  const entryTokens = contentTokens(input.entryText)
  const injectedTokens = input.injectedPhrases.flatMap((phrase) => contentTokens(phrase))

  const kept: string[] = []
  const borrowed: string[] = []

  for (const keyword of input.keywords) {
    const tokens = contentTokens(keyword)
    const isBorrowed =
      tokens.length > 0 && anyShared(tokens, injectedTokens) && !anyShared(tokens, entryTokens)
    if (isBorrowed) borrowed.push(keyword)
    else kept.push(keyword)
  }

  return { kept, borrowed }
}

export const screenBorrowedKeywords = (
  input: BorrowedKeywordInput & {
    moodEntryId: string
    log?: FastifyBaseLogger | undefined
  },
): string[] => {
  const { kept, borrowed } = findBorrowedKeywords(input)
  if (borrowed.length > 0) {
    input.log?.warn(
      {
        event: 'ai.memory.borrowed_keyword',
        moodEntryId: input.moodEntryId,
        droppedCount: borrowed.length,
      },
      'Memory keywords came from the injected context, not the entry; dropped before persisting',
    )
  }
  return kept
}
