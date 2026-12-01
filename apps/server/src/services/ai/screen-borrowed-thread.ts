import type { FastifyBaseLogger } from 'fastify'
import type { AiMemoryOpenThread } from './parse-ai-json'
import { allShared, anyShared, contentTokens } from './memory-attribution'

// The same crossing screen-borrowed-keywords.ts guards, on the field where it
// costs more. The 2026-08-21 sweep put an open thread in the injected block and
// then read what came back out: across four prompt designs every openThread the
// daily rider emitted was a verbatim copy of the injected label — the feeling
// word included — and several fired on entries that shared nothing with the
// thread at all. Genuine extraction on the arm with no thread injected was zero.
//
// Why this is the worse of the two crossings. A copied label makes
// groupOpenThreads count a second occurrence, which flips the rendered line from
// "not yet returned to" to "still coming back" on a day the person never came
// back — a claim the brief requires to be true — and the thread card then hands
// them that label as their own words. The keyword version corrupts grouping;
// this one fabricates authorship.
//
// A prompt-side provenance rule holds today at n=216 on gpt-4o-mini. That is not
// a guarantee: a model bump reopens it silently and nothing would say so. The
// persistence path screens it.
//
// POSTURE. The two errors are not symmetric. A refused genuine thread costs one
// absent thread card and one uncounted occurrence — the person sees nothing,
// and nothing false is stored. A kept copied thread puts words in their mouth
// and inflates a count that drives a user-visible claim about their own week.
// So the guard is tuned toward refusal, and it is deliberately dumb about
// paraphrase in the one direction where being dumb is cheap.
//
// THE TEST, and why it is stricter than the keyword one. A label is allowed to
// be a paraphrase — the prompt tells the model to name a thing the person only
// described — so demanding that a label appear in the entry verbatim would drop
// most genuine labels, and thread yield is already the starved part of this
// feature. So the refusal needs both halves, read at phrase level:
//   1. the label adds NOTHING to the injected phrases — every one of its content
//      words is traceable there. One word of its own is enough to keep it,
//      because a copy has no words of its own.
//   2. the label is grounded NOWHERE in the entry — not one of its content words
//      reaches anything the person wrote. One word that does is enough to keep
//      it, because a paraphrase of today's entry carries today's vocabulary.
// Between them, only a phrase that is wholly the injected block's and in no part
// theirs is refused. That is what a copy is.
//
// THE FEELING FIELD IS NOT EVIDENCE. It is one plain feeling word in the user's
// language, drawn in practice from a small shared emotional vocabulary, so an
// injected "tristeza" and an emitted "tristeza" are the expected result of two
// sad days and discriminate nothing — treating a match as proof of copying would
// refuse genuine threads at exactly the moments a thread matters most. It is
// also not where the harm lives: the label is what renderMemoryContext hands
// back as their words and what the thread card prints, and the feeling never
// independently drives the occurrence count. So the label alone is tested — and
// when the label is refused the feeling goes with it, because an open thread is
// one object, not two fields.

// Labels are phrase-shaped and often sentence-shaped in ES and CA ("que me han
// echado del trabajo"), so they carry pronouns and auxiliaries that a keyword
// never does. Left in, a stray "me" in the entry would ground a wholly copied
// label — the same rescue-on-an-article failure FUNCTION_WORDS exists to
// prevent, one grammatical layer up. Function words only: never a noun, never a
// verb that names anything.
const LABEL_STOP_WORDS: ReadonlySet<string> = new Set([
  'about', 'after', 'again', 'all', 'am', 'any', 'because', 'before', 'both', 'can', 'could', 'did',
  'do', 'does', 'had', 'has', 'have', 'he', 'him', 'how', 'into', 'just', 'me', 'more', 'much', 'only',
  'own', 'same', 'she', 'should', 'still', 'such', 'they', 'them', 'us', 'we', 'what', 'when', 'where',
  'which', 'while', 'who', 'whose', 'why', 'will', 'would', 'ha', 'habia', 'han', 'hemos', 'como',
  'cuando', 'cual', 'cuales', 'desde', 'donde', 'hasta', 'muy', 'porque', 'quien', 'sin', 'sobre',
  'tambien', 'todo', 'toda', 'todos', 'todas', 'ens', 'et', 'hem', 'heu', 'haver', 'com', 'quan',
  'quin', 'quina', 'fins', 'sense', 'tot', 'tota', 'tots', 'totes', 'vaig', 'vam', 'van', 'vas',
  'vau', 'ate', 'quando', 'onde', 'quem', 'sem', 'tambem', 'tudo', 'muito',
])

export type BorrowedThreadInput = {
  openThread: AiMemoryOpenThread | null
  entryText: string
  injectedPhrases: readonly string[]
}

export const isBorrowedThread = (input: BorrowedThreadInput): boolean => {
  if (input.openThread === null) return false

  const labelTokens = contentTokens(input.openThread.label, LABEL_STOP_WORDS)
  if (labelTokens.length === 0) return false

  const injectedTokens = input.injectedPhrases.flatMap((phrase) => contentTokens(phrase))
  if (injectedTokens.length === 0) return false

  const entryTokens = contentTokens(input.entryText)

  return allShared(labelTokens, injectedTokens) && !anyShared(labelTokens, entryTokens)
}

export const screenBorrowedThread = (
  input: BorrowedThreadInput & {
    moodEntryId: string
    log?: FastifyBaseLogger | undefined
  },
): AiMemoryOpenThread | null => {
  if (!isBorrowedThread(input)) return input.openThread

  input.log?.warn(
    {
      event: 'ai.memory.borrowed_thread',
      moodEntryId: input.moodEntryId,
    },
    'Open thread came from the injected context, not the entry; dropped before persisting',
  )
  return null
}
