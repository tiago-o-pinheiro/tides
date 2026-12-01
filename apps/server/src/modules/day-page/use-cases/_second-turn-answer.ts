import type { EntryReply } from '@prisma/client'
import type { FastifyBaseLogger } from 'fastify'
import type { SupportedLocale } from '@tides/translations'
import { getReplyAnswer } from '../../../services/ai/reply/get-reply-answer'
import { loadReplyAnswerContext } from './_reply-answer-context'

export type SecondTurnAnswerInput = {
  userId: string
  entry: { id: string; reflection: string; capturedAt: Date; localDayKey: string | null }
  reading: { title: string; paragraphs: readonly string[]; question: string | null }
  turnOne: Pick<EntryReply, 'text' | 'answer'>
  turnTwoText: string
  locale: SupportedLocale
  now: Date
  log?: FastifyBaseLogger | undefined
}

export const answerSecondTurn = async (input: SecondTurnAnswerInput): Promise<string | null> => {
  try {
    const context = await loadReplyAnswerContext(input)
    return await getReplyAnswer(
      {
        locale: input.locale,
        entry: input.entry.reflection,
        reading: input.reading,
        turnOne: { reply: input.turnOne.text, answer: input.turnOne.answer },
        turnTwo: input.turnTwoText,
        ...context,
      },
      input.log,
    )
  } catch (err) {
    input.log?.warn({ err }, '[reply:answer] second-turn answer failed; answering canned')
    return null
  }
}
