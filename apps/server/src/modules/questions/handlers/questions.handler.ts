import { StatusCodes } from 'http-status-codes'
import type { FastifyHandler } from '../../../core/types/fastify.types'
import {
  type GetQuestionsStateDto,
  type RecordQuestionResponseDto,
  type RecordQuestionsConsentDto,
} from '../dtos/questions.dtos'
import { GetQuestionsStateUseCase } from '../use-cases/get-questions-state.use-case'
import { RecordQuestionResponseUseCase } from '../use-cases/record-question-response.use-case'
import { RecordQuestionsConsentUseCase } from '../use-cases/record-questions-consent.use-case'

export class QuestionsHandler {
  getState: FastifyHandler<typeof GetQuestionsStateDto> = async (request, reply) => {
    const state = await new GetQuestionsStateUseCase().execute(request.user.id)
    reply.code(StatusCodes.OK).send(state)
  }

  recordConsent: FastifyHandler<typeof RecordQuestionsConsentDto> = async (
    request,
    reply,
  ) => {
    const state = await new RecordQuestionsConsentUseCase().execute(
      request.user.id,
      request.body,
    )
    reply.code(StatusCodes.OK).send(state)
  }

  record: FastifyHandler<typeof RecordQuestionResponseDto> = async (request, reply) => {
    const state = await new RecordQuestionResponseUseCase().execute(
      request.user.id,
      request.body,
    )
    reply.code(StatusCodes.OK).send(state)
  }
}
