import type { SupportedLocale } from '@tides/translations'
import { REPLY_EXEMPLARS, REPLY_SYSTEM_MESSAGE } from './reply-prompt-text'

export type ReplyPromptInput = {
  entryLanguage: SupportedLocale
  entry: string
  reading: { paragraphs: readonly string[]; question: string | null }
  replyNow: string
}

export const buildReplySystemMessage = (): string => REPLY_SYSTEM_MESSAGE

const exemplarLines = (locale: SupportedLocale): string[] =>
  REPLY_EXEMPLARS[locale].map(
    (exemplar) =>
      `Example entry: ${JSON.stringify(exemplar.entry)}\nExample reply: ${JSON.stringify(exemplar.replyNow)} -> ${JSON.stringify({ text: exemplar.text })}`,
  )

export const buildReplyPrompt = (input: ReplyPromptInput): string =>
  [
    `Entry language: ${input.entryLanguage}`,
    'Examples (format and register only):',
    ...exemplarLines(input.entryLanguage),
    `Entry: ${JSON.stringify(input.entry)}`,
    `Reading: ${JSON.stringify({ paragraphs: input.reading.paragraphs, question: input.reading.question })}`,
    `Reply now: ${JSON.stringify(input.replyNow)}`,
  ].join('\n')
