import type { SupportedLocale } from '@tides/translations'
import { REPLY_ANSWER_EXEMPLARS, type ReplyAnswerExemplar } from './reply-answer-exemplars'
import { REPLY_ANSWER_EXEMPLARS_HEADING, REPLY_ANSWER_INSTRUCTIONS } from './reply-answer-prompt-text'

export type ReplyAnswerPassage = { when: string; sentences: readonly string[] }

export type ReplyAnswerObservation = { sentence: string; evidence: string }

export type ReplyAnswerPromptInput = {
  locale: SupportedLocale
  entry: string
  reading: { title: string; paragraphs: readonly string[]; question: string | null }
  turnOne: { reply: string; answer: string | null }
  turnTwo: string
  labels: readonly string[]
  earlier: readonly ReplyAnswerPassage[]
  observations: readonly ReplyAnswerObservation[]
}

const quoted = (text: string): string => JSON.stringify(text)

const optionalBlocks = (input: ReplyAnswerPromptInput): string[] => [
  ...(input.labels.length > 0 ? [`Labels: ${JSON.stringify(input.labels)}`] : []),
  ...input.earlier.map((passage) => `Earlier: ${passage.when}: ${passage.sentences.map(quoted).join(' ')}`),
  ...(input.observations.length > 0
    ? [
        `Observations: ${JSON.stringify(
          input.observations.map((observation) => ({ statement: observation.sentence, evidence: observation.evidence })),
        )}`,
      ]
    : []),
]

export const buildReplyAnswerPrompt = (input: ReplyAnswerPromptInput): string =>
  [
    `Locale: ${input.locale}`,
    `Entry: ${quoted(input.entry)}`,
    `Reading: ${JSON.stringify({
      title: input.reading.title,
      paragraphs: input.reading.paragraphs,
      question: input.reading.question,
    })}`,
    `Turn 1: ${JSON.stringify({ reply: input.turnOne.reply, answer: input.turnOne.answer })}`,
    `Turn 2: ${quoted(input.turnTwo)}`,
    ...optionalBlocks(input),
  ].join('\n')

const exemplarInput = (locale: SupportedLocale, exemplar: ReplyAnswerExemplar): ReplyAnswerPromptInput => ({
  locale,
  entry: exemplar.entry,
  reading: exemplar.reading,
  turnOne: exemplar.turnOne,
  turnTwo: exemplar.turnTwo,
  labels: exemplar.labels ?? [],
  earlier: exemplar.earlier ?? [],
  observations: (exemplar.observations ?? []).map(({ statement, evidence }) => ({ sentence: statement, evidence })),
})

const renderExemplar = (locale: SupportedLocale, exemplar: ReplyAnswerExemplar, index: number): string =>
  [
    `Example ${index + 1}`,
    buildReplyAnswerPrompt(exemplarInput(locale, exemplar)),
    `Output: ${JSON.stringify(exemplar.output)}`,
  ].join('\n')

export const buildReplyAnswerSystemMessage = (locale: SupportedLocale): string =>
  [
    REPLY_ANSWER_INSTRUCTIONS,
    REPLY_ANSWER_EXEMPLARS_HEADING,
    ...REPLY_ANSWER_EXEMPLARS[locale].map((exemplar, index) => renderExemplar(locale, exemplar, index)),
  ].join('\n\n')
