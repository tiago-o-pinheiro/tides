import { StatusCodes } from 'http-status-codes'
import { clientSupports } from '../../../core/client-capability/client-capability'
import {
  withoutAstrologyProfileFields,
  withoutNatalDisclosure,
} from '../../../core/client-capability/restrict-astrology'
import type { FastifyHandler } from '../../../core/types/fastify.types'
import { DeleteMeUseCase } from '../use-cases/delete-me.use-case'
import { ExportMeUseCase } from '../use-cases/export-me.use-case'
import { RecordTermsUseCase } from '../use-cases/record-terms.use-case'
import { GetMeUseCase } from '../use-cases/get-me.use-case'
import { UpdateMeUseCase } from '../use-cases/update-me.use-case'
import {
  type DeleteMeDto,
  type ExportMeDto,
  type GetMeDto,
  type RecordTermsDto,
  type UpdateMeDto,
} from '../dtos/user.dtos'

export class UserHandler {
  getMe: FastifyHandler<typeof GetMeDto> = async (request, reply) => {
    const user = await new GetMeUseCase().execute(request.user.id)
    reply
      .code(StatusCodes.OK)
      .send(clientSupports(request, 'astrology') ? user : withoutNatalDisclosure(user))
  }

  updateMe: FastifyHandler<typeof UpdateMeDto> = async (request, reply) => {
    const astrologyCapable = clientSupports(request, 'astrology')
    const user = await new UpdateMeUseCase().execute(
      request.user.id,
      astrologyCapable ? request.body : withoutAstrologyProfileFields(request.body),
      request.log,
    )
    reply
      .code(StatusCodes.OK)
      .send(astrologyCapable ? user : withoutNatalDisclosure(user))
  }

  recordTerms: FastifyHandler<typeof RecordTermsDto> = async (request, reply) => {
    const user = await new RecordTermsUseCase().execute(request.user.id, request.body)
    reply
      .code(StatusCodes.OK)
      .send(clientSupports(request, 'astrology') ? user : withoutNatalDisclosure(user))
  }

  exportMe: FastifyHandler<typeof ExportMeDto> = async (request, reply) => {
    // A requested portability file includes historical Android records even
    // when the current client cannot display astrology in its journal UI.
    const payload = await new ExportMeUseCase().execute(request.user.id)
    reply.code(StatusCodes.OK).send(payload)
  }

  deleteMe: FastifyHandler<typeof DeleteMeDto> = async (request, reply) => {
    await new DeleteMeUseCase().execute(request.user.id, request.log)
    reply.code(StatusCodes.NO_CONTENT).send()
  }
}
