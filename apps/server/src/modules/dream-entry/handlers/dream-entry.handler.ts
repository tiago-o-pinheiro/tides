import { GetDreamPageDto, SetDreamLabelRemovedDto } from '../dtos/dream-entry.dtos'
import { GetDreamPageUseCase } from '../use-cases/get-dream-page.use-case'
import { SetDreamLabelRemovedUseCase } from '../use-cases/set-dream-label-removed.use-case'
import { Value } from '@sinclair/typebox/value'
import { clientAppVersionAtLeast } from '../../../core/client-capability/client-capability'
import { UNTRUNCATED_DREAM_MIN_APP_VERSION } from '../use-cases/_legacy-dream'
import { StatusCodes } from 'http-status-codes'
import type { FastifyHandler } from '../../../core/types/fastify.types'
import {
  CreateDreamEntryDto,
  type GetDreamEntriesDto,
  UpdateDreamEntryDto,
} from '../dtos/dream-entry.dtos'
import { CreateDreamEntryUseCase } from '../use-cases/create-dream-entry.use-case'
import { GetDreamEntriesUseCase } from '../use-cases/get-dream-entries.use-case'
import { UpdateDreamEntryUseCase } from '../use-cases/update-dream-entry.use-case'

export class DreamEntryHandler {
  getPage: FastifyHandler<typeof GetDreamPageDto> = async (request, reply) => {
    const { id } = Value.Decode(GetDreamPageDto.params, request.params)
    const { locale } = Value.Decode(GetDreamPageDto.querystring, request.query)
    reply.code(200).send(await new GetDreamPageUseCase().execute(request.user.id, id, locale))
  }
  setLabelRemoved: FastifyHandler<typeof SetDreamLabelRemovedDto> = async (request, reply) => {
    const { id, labelId } = Value.Decode(SetDreamLabelRemovedDto.params, request.params)
    const { removed } = Value.Decode(SetDreamLabelRemovedDto.body, request.body)
    reply
      .code(200)
      .send(await new SetDreamLabelRemovedUseCase().execute(request.user.id, id, labelId, removed))
  }

  getMany: FastifyHandler<typeof GetDreamEntriesDto> = async (request, reply) => {
    const dreams = await new GetDreamEntriesUseCase().execute(request.user.id, request.query)
    reply.code(StatusCodes.OK).send(dreams)
  }

  create: FastifyHandler<typeof CreateDreamEntryDto> = async (request, reply) => {
    const dream = await new CreateDreamEntryUseCase().execute(
      request.user.id,
      request.body,
      Value.Decode(CreateDreamEntryDto.querystring, request.query),
      request.log,
    )
    reply.code(StatusCodes.CREATED).send(dream)
  }

  update: FastifyHandler<typeof UpdateDreamEntryDto> = async (request, reply) => {
    const dream = await new UpdateDreamEntryUseCase().execute(
      request.user.id,
      Value.Decode(UpdateDreamEntryDto.params, request.params).id,
      request.body,
      Value.Decode(UpdateDreamEntryDto.querystring, request.query),
      request.log,
      clientAppVersionAtLeast(request, UNTRUNCATED_DREAM_MIN_APP_VERSION),
    )
    reply.code(StatusCodes.OK).send(dream)
  }
}
