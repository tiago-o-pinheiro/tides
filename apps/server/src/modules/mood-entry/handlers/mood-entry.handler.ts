import { StatusCodes } from 'http-status-codes'
import {
  clientAppVersionAtLeast,
  clientSupports,
} from '../../../core/client-capability/client-capability'
import {
  withoutMoonSign,
  withoutMoonSigns,
} from '../../../core/client-capability/restrict-astrology'
import type { FastifyHandler } from '../../../core/types/fastify.types'
import { entriesForRequest, entryForRequest } from './capture-hour-opt-in'
import { CreateMoodEntryUseCase } from '../use-cases/create-mood-entry.use-case'
import { GetAnniversaryCandidatesUseCase } from '../use-cases/get-anniversary-candidates.use-case'
import { GetAffectFieldUseCase } from '../use-cases/get-affect-field.use-case'
import { GetMoodEntriesUseCase } from '../use-cases/get-mood-entries.use-case'
import { GetMoodEntryUseCase } from '../use-cases/get-mood-entry.use-case'
import { GetTodayMoodEntryUseCase } from '../use-cases/get-today-mood-entry.use-case'
import { UpdateMoodEntryUseCase } from '../use-cases/update-mood-entry.use-case'
import { UNTRUNCATED_REFLECTION_MIN_APP_VERSION } from '../use-cases/_legacy-reflection'
import {
  type CreateMoodEntryDto,
  type GetAffectFieldDto,
  type GetAnniversaryCandidatesDto,
  type GetMoodEntriesDto,
  type GetMoodEntryDto,
  type GetTodayMoodEntryDto,
  type UpdateMoodEntryDto,
} from '../dtos/mood-entry.dtos'

export class MoodEntryHandler {
  getMany: FastifyHandler<typeof GetMoodEntriesDto> = async (request, reply) => {
    const entries = entriesForRequest(
      await new GetMoodEntriesUseCase().execute(request.user.id, request.query),
      request.query.withCaptureHour,
    )
    reply
      .code(StatusCodes.OK)
      .send(clientSupports(request, 'astrology') ? entries : withoutMoonSigns(entries))
  }

  getAnniversaryCandidates: FastifyHandler<typeof GetAnniversaryCandidatesDto> = async (
    request,
    reply,
  ) => {
    const candidates = entriesForRequest(
      await new GetAnniversaryCandidatesUseCase().execute(request.user.id, request.query),
      request.query.withCaptureHour,
    )
    reply
      .code(StatusCodes.OK)
      .send(clientSupports(request, 'astrology') ? candidates : withoutMoonSigns(candidates))
  }

  getField: FastifyHandler<typeof GetAffectFieldDto> = async (request, reply) => {
    const field = await new GetAffectFieldUseCase().execute(request.user.id)
    reply.code(StatusCodes.OK).send(field)
  }

  getOne: FastifyHandler<typeof GetMoodEntryDto> = async (request, reply) => {
    const entry = entryForRequest(
      await new GetMoodEntryUseCase().execute(request.user.id, request.params.id),
      request.query.withCaptureHour,
    )
    reply
      .code(StatusCodes.OK)
      .send(clientSupports(request, 'astrology') ? entry : withoutMoonSign(entry))
  }

  getToday: FastifyHandler<typeof GetTodayMoodEntryDto> = async (request, reply) => {
    const todayEntry = await new GetTodayMoodEntryUseCase().execute(
      request.user.id,
      request.query,
    )
    const entry = todayEntry === null ? null : entryForRequest(todayEntry, request.query.withCaptureHour)
    reply
      .code(StatusCodes.OK)
      .send(entry === null || clientSupports(request, 'astrology') ? entry : withoutMoonSign(entry))
  }

  create: FastifyHandler<typeof CreateMoodEntryDto> = async (request, reply) => {
    const astrologyCapable = clientSupports(request, 'astrology')
    const entry = entryForRequest(
      await new CreateMoodEntryUseCase().execute(
        request.user.id,
        request.body,
        request.query,
        request.log,
        astrologyCapable,
      ),
      request.query.withCaptureHour,
    )
    reply
      .code(StatusCodes.CREATED)
      .send(astrologyCapable ? entry : withoutMoonSign(entry))
  }

  update: FastifyHandler<typeof UpdateMoodEntryDto> = async (request, reply) => {
    const astrologyCapable = clientSupports(request, 'astrology')
    const entry = entryForRequest(
      await new UpdateMoodEntryUseCase().execute(
        request.user.id,
        request.params.id,
        request.body,
        request.query,
        request.log,
        clientAppVersionAtLeast(request, UNTRUNCATED_REFLECTION_MIN_APP_VERSION),
        astrologyCapable,
      ),
      request.query.withCaptureHour,
    )
    reply
      .code(StatusCodes.OK)
      .send(astrologyCapable ? entry : withoutMoonSign(entry))
  }
}
