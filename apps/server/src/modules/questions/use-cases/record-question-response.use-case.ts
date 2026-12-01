import { Value } from '@sinclair/typebox/value'
import { StatusCodes } from 'http-status-codes'
import { Models } from '@tides/models'
import { DomainError } from '../../../core/errors/domain-error'
import {
  toQuestionsState,
  type QuestionsConsentRecord,
} from '../adapters/questions-consent.adapter'
import { readStoredAnswers, toHeldAnswersState } from '../adapters/stored-answers.adapter'
import { QuestionSetResponseRepository } from '../repositories/question-set-response.repository'
import { RecordQuestionResponseInput } from '../schemas/questions.schema'
import type { StorableQuestionAnswer } from '../types/questions.types'
import { ReadQuestionsConsentUseCase } from './read-questions-consent.use-case'

export class RecordQuestionResponseUseCase {
  private readonly questionSetResponseRepository = new QuestionSetResponseRepository()

  execute = async (
    userId: string,
    payload: RecordQuestionResponseInput,
  ): Promise<Models.QuestionsState> => {
    const input = Value.Decode(RecordQuestionResponseInput, payload)
    const consent = await new ReadQuestionsConsentUseCase().execute(userId)
    const consentVersion = this.readConsentedVersion(consent)

    const answers = readStoredAnswers(input.answers)
    this.assertResponseIsCoherent(answers)

    const stored = await this.questionSetResponseRepository.replaceForUser({
      userId,
      outcome: input.outcome,
      itemSetVersion: input.itemSetVersion,
      // The stored version, never `input.consentVersion`. The consent was
      // collected in onboarding by a surface this payload has no part in, so a
      // client-supplied version would be a claim about a moment the client did
      // not witness.
      consentVersion,
      answers,
    })

    return Value.Encode(
      Models.QuestionsState,
      toQuestionsState(toHeldAnswersState([stored]), consent),
    )
  }

  private readConsentedVersion = (consent: QuestionsConsentRecord): string => {
    if (consent.standing === 'granted' && consent.version !== null) return consent.version
    throw new DomainError({
      code: 'QUESTIONS_CONSENT_MISSING',
      message: 'These answers cannot be stored without a recorded consent.',
      statusCode: StatusCodes.FORBIDDEN,
    })
  }

  private assertResponseIsCoherent = (
    answers: readonly StorableQuestionAnswer[],
  ): void => {
    if (answers.length === 0) {
      throw new DomainError({
        code: 'QUESTION_RESPONSE_EMPTY',
        message: 'A kept response carries an entry for every item shown.',
        statusCode: StatusCodes.BAD_REQUEST,
      })
    }
    const itemIds = new Set(answers.map((answer) => answer.itemId))
    if (itemIds.size !== answers.length) {
      throw new DomainError({
        code: 'QUESTION_RESPONSE_DUPLICATE_ITEM',
        message: 'Each item appears once in a response.',
        statusCode: StatusCodes.BAD_REQUEST,
      })
    }
  }
}
