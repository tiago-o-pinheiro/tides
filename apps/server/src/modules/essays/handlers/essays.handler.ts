import { StatusCodes } from 'http-status-codes'
import type { FastifyHandler } from '../../../core/types/fastify.types'
import {
  type DismissEssayDto,
  type GetEssayStatesDto,
  type GetEssaysDto,
  type PinEssayDto,
  type UndismissEssayDto,
  type UnpinEssayDto,
} from '../dtos/essays.dtos'
import { DismissEssayUseCase } from '../use-cases/dismiss-essay.use-case'
import { GetEssayStatesUseCase } from '../use-cases/get-essay-states.use-case'
import { GetEssaysUseCase } from '../use-cases/get-essays.use-case'
import { PinEssayUseCase } from '../use-cases/pin-essay.use-case'
import { UndismissEssayUseCase } from '../use-cases/undismiss-essay.use-case'
import { UnpinEssayUseCase } from '../use-cases/unpin-essay.use-case'

const CATALOG_CACHE_CONTROL = 'private, max-age=300, must-revalidate'

export class EssaysHandler {
  getMany: FastifyHandler<typeof GetEssaysDto> = async (request, reply) => {
    const result = await new GetEssaysUseCase().execute(
      request.query.locale,
      request.headers['if-none-match'],
    )
    reply.header('ETag', result.etag).header('Cache-Control', CATALOG_CACHE_CONTROL)
    if (result.notModified) {
      reply.code(StatusCodes.NOT_MODIFIED).send()
      return
    }
    reply.code(StatusCodes.OK).send(result.payload)
  }

  getStates: FastifyHandler<typeof GetEssayStatesDto> = async (request, reply) => {
    const states = await new GetEssayStatesUseCase().execute(request.user.id)
    reply.code(StatusCodes.OK).send(states)
  }

  pin: FastifyHandler<typeof PinEssayDto> = async (request, reply) => {
    const state = await new PinEssayUseCase().execute(request.user.id, request.params.id)
    reply.code(StatusCodes.OK).send(state)
  }

  unpin: FastifyHandler<typeof UnpinEssayDto> = async (request, reply) => {
    const state = await new UnpinEssayUseCase().execute(
      request.user.id,
      request.params.id,
      request.query.withhold === 'week',
    )
    reply.code(StatusCodes.OK).send(state)
  }

  dismiss: FastifyHandler<typeof DismissEssayDto> = async (request, reply) => {
    const state = await new DismissEssayUseCase().execute(request.user.id, request.params.id)
    reply.code(StatusCodes.OK).send(state)
  }

  undismiss: FastifyHandler<typeof UndismissEssayDto> = async (request, reply) => {
    const state = await new UndismissEssayUseCase().execute(request.user.id, request.params.id)
    reply.code(StatusCodes.OK).send(state)
  }
}
