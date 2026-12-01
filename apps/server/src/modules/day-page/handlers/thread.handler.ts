import { Value } from '@sinclair/typebox/value'
import { Models } from '@tides/models'
import { OpenThreadsQuery, ThreadEntryParams } from '../schemas/thread.schema'
import { GetOpenThreadsUseCase } from '../use-cases/get-open-threads.use-case'
import { DropThreadOfferUseCase } from '../use-cases/drop-thread-offer.use-case'
import { StatusCodes } from 'http-status-codes'
import type { FastifyHandler } from '../../../core/types/fastify.types'
import type { DropThreadDto, DropThreadOfferDto, GetKeptThreadDto, GetOpenThreadsDto, SetThreadChoiceDto } from '../dtos/thread.dtos'
import { DropThreadUseCase } from '../use-cases/drop-thread.use-case'
import { GetKeptThreadUseCase } from '../use-cases/get-kept-thread.use-case'
import { SetThreadChoiceUseCase } from '../use-cases/set-thread-choice.use-case'

export class ThreadHandler {
  getOpen: FastifyHandler<typeof GetOpenThreadsDto> = async (request, reply) => {
    const query = Value.Decode(OpenThreadsQuery, request.query)
    const result = await new GetOpenThreadsUseCase().execute(request.user.id, query.limit)
    reply.code(StatusCodes.OK).send(Value.Encode(Models.OpenThreads, result))
  }

  dropOffer: FastifyHandler<typeof DropThreadOfferDto> = async (request, reply) => {
    const { id } = Value.Decode(ThreadEntryParams, request.params)
    await new DropThreadOfferUseCase().execute(request.user.id, id)
    reply.code(StatusCodes.NO_CONTENT).send()
  }

  setChoice: FastifyHandler<typeof SetThreadChoiceDto> = async (request, reply) => {
    const offer = await new SetThreadChoiceUseCase().execute(request.user.id, request.params.id, request.body)
    reply.code(StatusCodes.OK).send(offer)
  }

  getKept: FastifyHandler<typeof GetKeptThreadDto> = async (request, reply) => {
    const kept = await new GetKeptThreadUseCase().execute(request.user.id)
    reply.code(StatusCodes.OK).send(kept)
  }

  drop: FastifyHandler<typeof DropThreadDto> = async (request, reply) => {
    await new DropThreadUseCase().execute(request.user.id, request.params.id)
    reply.code(StatusCodes.NO_CONTENT).send()
  }
}
