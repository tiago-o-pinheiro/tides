import { Value } from '@sinclair/typebox/value'
import { Prisma } from '@prisma/client'
import type { FastifyBaseLogger } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { getSky, getTransitSnapshot, type TransitSnapshot } from '@tides/astro'
import { type Models } from '@tides/models'
import { normalizeLocale, type SupportedLocale } from '@tides/translations'
import { DomainError } from '../../../core/errors/domain-error'
import { getCachedTransitSnapshot } from '../../../services/astro-cache/sky-cache'
import { UserRepository } from '../../auth/repositories/user.repository'
import { getCachedWeatherSnapshot } from '../../../services/weather/weather-cache'
import { enqueue } from '../../../services/dispatch-queue/dispatch-queue'
import { isUniqueConstraintError } from '../../../core/errors/prisma-error'
import { MoodEntryInclude, MoodEntryRepository } from '../repositories/mood-entry.repository'
import { CreateMoodEntryInput, MoodEntry } from '../schemas/mood-entry.schema'
import {
  assertCreateWindowBounds,
  dayKeyFromRange,
  resolveDayRange,
  type DayRangeInput,
} from './_resolve-day-range'
import { encodeMoodEntry } from './_encode-mood-entry'
import { moodSlotFromDescriptor } from './_mood-slot-from-descriptor'
import {
  boundedWeatherCoords,
  isFinalLiveAnchor,
  isWeatherFetchedAfterCapture,
  weatherSnapshotFields,
} from './_weather-anchor'
import { writtenWhereFields } from './_written-where'
import {
  DispatchInsightUseCase,
  type DispatchInput,
} from '../../insights/use-cases/dispatch-insight.use-case'
import { mindsetTimeOfDayFromOffset } from '../../insights/use-cases/_mindset-prompt'
import { DispatchPatternIfDueUseCase } from '../../insights/use-cases/dispatch-pattern-if-due.use-case'
import { DispatchLeaningIfDueUseCase } from '../../insights/use-cases/dispatch-leaning-if-due.use-case'
import { RefreshAwarenessUseCase, refreshLocalDayOf } from '../../awareness/use-cases/refresh-awareness.use-case'
import { screenSelfHarm } from '../../../services/ai/moderation-client'
import { ResumeThreadUseCase } from '../../day-page/use-cases/resume-thread.use-case'

export class CreateMoodEntryUseCase {
  private readonly moodEntryRepository = new MoodEntryRepository()
  private readonly userRepository = new UserRepository()

  execute = async (
    userId: string,
    payload: CreateMoodEntryInput,
    range?: DayRangeInput,
    log?: FastifyBaseLogger,
    astrologyCapable = true,
  ): Promise<MoodEntry> => {
    const decoded = Value.Decode(CreateMoodEntryInput, payload)

    const moodSlot = decoded.moodSlot ?? moodSlotFromDescriptor(decoded.descriptor) ?? null

    let skySnapshot: TransitSnapshot | null = null
    if (astrologyCapable) {
      try {
        skySnapshot = getCachedTransitSnapshot(new Date(decoded.capturedAt))
      } catch {
        skySnapshot = null
      }
    }
    const moonSign = skySnapshot?.positions.moon?.sign ?? null

    const dayRange = resolveDayRange(range)
    assertCreateWindowBounds(dayRange, new Date(decoded.capturedAt))
    const localDayKey = dayKeyFromRange(dayRange)
    const { start, end } = dayRange
    const existingToday = await this.moodEntryRepository.getOne({
      where: {
        userId,
        capturedAt: { gte: start, lt: end },
      },
    })
    if (existingToday) {
      throw new DomainError({
        code: 'TODAY_ALREADY_EXISTS',
        message: "Today's entry already exists.",
        statusCode: StatusCodes.CONFLICT,
      })
    }

    const user = await this.userRepository.getUnique({
      where: { id: userId },
      select: {
        locationLat: true,
        locationLng: true,
        birthDate: true,
        birthTime: true,
        birthPlaceLat: true,
        birthPlaceLng: true,
        aiReflectionsEnabled: true,
        language: true,
      },
    })
    const liveCoords = boundedWeatherCoords(decoded.weatherLat, decoded.weatherLng)
    const weatherCoords =
      liveCoords ??
      (user?.locationLat != null && user?.locationLng != null
        ? { lat: user.locationLat, lng: user.locationLng }
        : null)
    const weather = weatherCoords
      ? await getCachedWeatherSnapshot(weatherCoords.lat, weatherCoords.lng, log)
      : null
    const isReplayFetchedWeather = isWeatherFetchedAfterCapture(
      new Date(decoded.capturedAt),
    )

    const astroSnapshot =
      astrologyCapable && user?.birthPlaceLat != null && user?.birthPlaceLng != null
        ? getTransitSnapshot(new Date(decoded.capturedAt))
        : null

    let row: Awaited<ReturnType<MoodEntryRepository['create']>>
    try {
      row = await this.moodEntryRepository.create({
        data: {
          intensity: decoded.intensity,
          moodSlot,
          descriptor: decoded.descriptor,
          reflection: decoded.reflection,
          capturedAt: new Date(decoded.capturedAt),
          localDayKey,
          ...writtenWhereFields(liveCoords, decoded),
          moonPhase:
            decoded.moonPhase ??
            this.resolveServerMoonPhase(decoded.capturedAt) ??
            Prisma.DbNull,
          moonSign,
          astroSnapshot:
            astroSnapshot !== null
              ? (astroSnapshot as unknown as Prisma.InputJsonValue)
              : Prisma.DbNull,
          ...(weather
            ? {
                weatherSnapshot: {
                  create: weatherSnapshotFields(weather, {
                    isReplayFetched: isReplayFetchedWeather,
                    isLiveAnchored: isFinalLiveAnchor(
                      liveCoords,
                      decoded.weatherFixAgeMs,
                    ),
                  }),
                },
              }
            : {}),
          user: { connect: { id: userId } },
        },
        include: MoodEntryInclude,
      })
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        const winner = await this.moodEntryRepository.getOne({
          where: { userId, capturedAt: { gte: start, lt: end } },
          include: MoodEntryInclude,
          orderBy: { capturedAt: 'desc' },
        })
        if (winner) return encodeMoodEntry(winner)
        throw new DomainError({
          code: 'TODAY_ALREADY_EXISTS',
          message: "Today's entry already exists.",
          statusCode: StatusCodes.CONFLICT,
        })
      }
      throw error
    }

    if (decoded.resumesThreadId) {
      await this.resumeThread(userId, decoded.resumesThreadId, row.id, log)
    }

    const aiReflectionsEnabled = user?.aiReflectionsEnabled ?? true
    const encoded = encodeMoodEntry(row)
    const locale = normalizeLocale(user?.language)

    if (!aiReflectionsEnabled) {
      this.enqueuePatternAndLeaningDispatch(
        { userId, locale, localDay: refreshLocalDayOf(row), log: log ?? undefined },
        log,
      )
      return encoded
    }

    if (decoded.reflection.trim().length === 0) {
      const timeOfDay =
        weather && weather.utcOffsetSeconds !== null
          ? mindsetTimeOfDayFromOffset(new Date(decoded.capturedAt), weather.utcOffsetSeconds)
          : undefined
      this.enqueueInsightDispatch(
        {
          moodEntryId: row.id,
          userId,
          kind: 'mindset',
          ...(timeOfDay ? { timeOfDay } : {}),
          clientTimeZone: decoded.clientTimeZone,
          astrologyCapable,
          log: log ?? undefined,
        },
        log,
      )
      return encoded
    }

    const flagged =
      (await screenSelfHarm(
        decoded.reflection,
        AbortSignal.timeout(SCREENING_TIMEOUT_MS),
        log,
      )) === true
    if (flagged) {
      await this.moodEntryRepository.update({
        where: { id: row.id },
        data: { safetyFlag: true },
      })
      return { ...encoded, safetyFlag: true }
    }

    this.enqueueInsightDispatch(
      {
        moodEntryId: row.id,
        userId,
        clientTimeZone: decoded.clientTimeZone,
        astrologyCapable,
        log: log ?? undefined,
      },
      log,
    )

    return encoded
  }

  private resumeThread = async (
    userId: string,
    threadId: string,
    entryId: string,
    log?: FastifyBaseLogger,
  ): Promise<{ label: string } | null> => {
    try {
      return await new ResumeThreadUseCase().execute(userId, threadId, entryId)
    } catch (error) {
      log?.warn({ event: 'thread.resume.failed', err: error }, 'resuming a kept thread failed')
      return null
    }
  }

  private resolveServerMoonPhase = (
    capturedAt: string,
  ): Models.MoonPhaseSnapshot | null => {
    const sky = getSky(new Date(capturedAt))
    return sky.degraded === true ? null : sky.moonPhase
  }

  private enqueueInsightDispatch = (
    input: DispatchInput,
    log?: FastifyBaseLogger,
  ): void => {
    const accepted = enqueue(() => new DispatchInsightUseCase().execute(input), log)
    if (!accepted) {
      log?.warn(
        { event: 'dispatch.queue.dropped', moodEntryId: input.moodEntryId },
        'insight dispatch dropped: pending cap reached',
      )
    }
  }

  private enqueuePatternAndLeaningDispatch = (
    input: {
      userId: string
      locale: SupportedLocale
      localDay: string
      log: FastifyBaseLogger | undefined
    },
    log?: FastifyBaseLogger,
  ): void => {
    const accepted = enqueue(async () => {
      const { localDay, ...dispatchInput } = input
      await new DispatchPatternIfDueUseCase().execute(dispatchInput)
      await new DispatchLeaningIfDueUseCase().execute(dispatchInput)
      await new RefreshAwarenessUseCase().execute({ userId: input.userId, localDay, log: input.log })
    }, log)
    if (!accepted) {
      log?.warn(
        { event: 'dispatch.queue.dropped', userId: input.userId, kind: 'pattern' },
        'pattern dispatch dropped: pending cap reached',
      )
    }
  }
}

const SCREENING_TIMEOUT_MS = 5000
