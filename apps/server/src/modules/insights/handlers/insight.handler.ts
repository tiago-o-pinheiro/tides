import { StatusCodes } from 'http-status-codes'
import { type Models } from '@tides/models'
import { isSupportedLocale, normalizeLocale } from '@tides/translations'
import { clientSupports } from '../../../core/client-capability/client-capability'
import type { FastifyHandler } from '../../../core/types/fastify.types'
import { GetInsightByMoodEntryUseCase } from '../use-cases/get-insight-by-mood-entry.use-case'
import { GetCurrentInsightUseCase } from '../use-cases/get-current-insight.use-case'
import { GetPatternCardUseCase } from '../use-cases/get-pattern-card.use-case'
import { GetLeaningCardUseCase } from '../use-cases/get-leaning-card.use-case'
import { GetMoonRecurrenceCardUseCase } from '../use-cases/get-moon-recurrence-card.use-case'
import { ComputeCurrentInsightsUseCase } from '../use-cases/compute-current-insights.use-case'
import { RegenerateInsightUseCase } from '../use-cases/regenerate-insight.use-case'
import { DispatchHoroscopeUseCase } from '../use-cases/dispatch-horoscope.use-case'
import { DispatchNatalStoryUseCase } from '../use-cases/dispatch-natal-story.use-case'
import { EvaluateGlimpseUseCase } from '../use-cases/evaluate-glimpse.use-case'
import { RecordGlimpseShownUseCase } from '../use-cases/record-glimpse-shown.use-case'
import { SelectMemoryThreadCardUseCase } from '../use-cases/select-memory-thread-card.use-case'
import { encodeInsight } from '../use-cases/_encode-insight'
import { GetRoomSkyUseCase } from '../../weather/use-cases/get-room-sky.use-case'
import {
  type GetActiveInsightsDto,
  type GetGlimpseDto,
  type GetInsightByMoodEntryDto,
  type GetCurrentInsightDto,
  type GetMemoryThreadDto,
  type GetNatalStoryDto,
  type PostHoroscopeDto,
  type RecordGlimpseDto,
  type RegenerateInsightDto,
} from '../dtos/insight.dtos'

const resolveQueryLocale = (raw: string | undefined): string | undefined =>
  raw === undefined
    ? undefined
    : isSupportedLocale(raw) || raw.toLowerCase() === 'ca' || raw.toLowerCase().startsWith('ca-')
      ? normalizeLocale(raw)
      : undefined

export class InsightHandler {
  getByMoodEntry: FastifyHandler<typeof GetInsightByMoodEntryDto> = async (request, reply) => {
    const insight = await new GetInsightByMoodEntryUseCase().execute(
      request.user.id,
      request.query.moodEntryId,
      resolveQueryLocale(request.query.locale),
    )
    reply.code(StatusCodes.OK).send(insight)
  }

  getCurrent: FastifyHandler<typeof GetCurrentInsightDto> = async (request, reply) => {
    const insight = await new GetCurrentInsightUseCase().execute(
      request.user.id,
      resolveQueryLocale(request.query.locale),
      request.query.cadence,
      clientSupports(request, 'astrology'),
    )
    reply.code(StatusCodes.OK).send(insight)
  }

  postHoroscope: FastifyHandler<typeof PostHoroscopeDto> = async (request, reply) => {
    const insight = await new DispatchHoroscopeUseCase().execute(
      request.user.id,
      request.body,
      resolveQueryLocale(request.query.locale),
      request.log,
      clientSupports(request, 'astrology'),
    )
    reply.code(StatusCodes.OK).send(insight)
  }

  getNatalStory: FastifyHandler<typeof GetNatalStoryDto> = async (request, reply) => {
    const insight = await new DispatchNatalStoryUseCase().execute(
      request.user.id,
      resolveQueryLocale(request.query.locale),
      request.log,
      clientSupports(request, 'astrology'),
    )
    reply.code(StatusCodes.OK).send(insight)
  }

  getMemoryThread: FastifyHandler<typeof GetMemoryThreadDto> = async (request, reply) => {
    const card = await new SelectMemoryThreadCardUseCase().execute(request.user.id)
    reply.code(StatusCodes.OK).send(card)
  }

  getActive: FastifyHandler<typeof GetActiveInsightsDto> = async (request, reply) => {
    const locale = resolveQueryLocale(request.query.locale)
    const astrologyCapable = clientSupports(request, 'astrology')
    const result = await new ComputeCurrentInsightsUseCase().execute(
      request.user.id,
      locale,
      request.query.clientTimeZone,
      astrologyCapable,
    )
    const items = result.items.map((row) => encodeInsight(row))

    let patternCards: Models.InsightItem[] = []
    try {
      const patterns = new GetPatternCardUseCase()
      if (request.query.withPatternCards === true) {
        patternCards = await patterns.executeMany(request.user.id, locale, astrologyCapable)
      } else {
        const card = await patterns.execute(request.user.id, locale, astrologyCapable)
        if (card !== null) patternCards = [card]
      }
    } catch (err) {
      request.log.error({ err }, '[patterns:serve] pattern card failed; serving daily items without it')
    }

    const activeItems = [...items, ...patternCards]

    if (request.query.withRoomSky !== true) {
      reply.code(StatusCodes.OK).send(activeItems)
      return
    }

    let roomSky: Models.RoomSky | null = null
    try {
      roomSky = await new GetRoomSkyUseCase().execute(request.log)
    } catch (err) {
      request.log.error({ err }, '[room-sky:serve] room sky failed; serving items without it')
    }

    const moonRecurrence = await new GetMoonRecurrenceCardUseCase().execute({
      userId: request.user.id,
      requestedLocale: locale,
      log: request.log,
    })

    // Its own slot, never `items` — a shipped client renders every member of
    // `items` and its new-insight trigger fires on any unseen id it finds
    // there, with no template filter. A weekly-regenerating leaning in the
    // array would push a notification every week on builds we cannot patch,
    // for the least confident sentence the app says.
    let leaning: Models.InsightItem | null = null
    try {
      leaning = await new GetLeaningCardUseCase().execute(request.user.id, locale)
    } catch (err) {
      request.log.error({ err }, '[leaning:serve] leaning card failed; serving the page without it')
    }

    reply.code(StatusCodes.OK).send({ items: activeItems, roomSky, moonRecurrence, leaning })
  }

  getGlimpse: FastifyHandler<typeof GetGlimpseDto> = async (request, reply) => {
    const result = await new EvaluateGlimpseUseCase().execute(
      request.user.id,
      request.query.surface,
      resolveQueryLocale(request.query.locale),
      clientSupports(request, 'astrology'),
    )
    reply.code(StatusCodes.OK).send(result)
  }

  recordGlimpse: FastifyHandler<typeof RecordGlimpseDto> = async (request, reply) => {
    await new RecordGlimpseShownUseCase().execute(
      request.user.id,
      request.body.surface,
      request.body.items,
    )
    reply.code(StatusCodes.NO_CONTENT).send()
  }

  regenerate: FastifyHandler<typeof RegenerateInsightDto> = async (request, reply) => {
    await new RegenerateInsightUseCase().execute(
      request.user.id,
      request.body,
      request.log,
    )
    reply.code(StatusCodes.NO_CONTENT).send()
  }
}
