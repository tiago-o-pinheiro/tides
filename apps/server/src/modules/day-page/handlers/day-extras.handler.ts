import { StatusCodes } from 'http-status-codes'
import type { FastifyHandler } from '../../../core/types/fastify.types'
import type { GetDayExtrasDto, GetLabelPageDto, SetEntryLabelRemovedDto } from '../dtos/day-extras.dtos'
import { GetDayExtrasUseCase } from '../use-cases/get-day-extras.use-case'
import { GetLabelPageUseCase } from '../use-cases/get-label-page.use-case'
import { SetEntryLabelRemovedUseCase } from '../use-cases/set-entry-label-removed.use-case'

export class DayExtrasHandler {
  getExtras: FastifyHandler<typeof GetDayExtrasDto> = async (request, reply) => {
    const extras = await new GetDayExtrasUseCase().execute(request.user.id, request.params.id)
    reply.code(StatusCodes.OK).send(extras)
  }

  setLabelRemoved: FastifyHandler<typeof SetEntryLabelRemovedDto> = async (request, reply) => {
    const labels = await new SetEntryLabelRemovedUseCase().execute(
      request.user.id,
      request.params.id,
      request.params.labelId,
      request.body.removed,
    )
    reply.code(StatusCodes.OK).send(labels)
  }

  getLabelPage: FastifyHandler<typeof GetLabelPageDto> = async (request, reply) => {
    const page = await new GetLabelPageUseCase().execute(request.user.id, request.params.labelId, request.query)
    reply.code(StatusCodes.OK).send(page)
  }
}
