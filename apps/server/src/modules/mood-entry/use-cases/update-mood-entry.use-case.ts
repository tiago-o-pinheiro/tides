import { Value } from '@sinclair/typebox/value'
import type {
  MoodEntry as PrismaMoodEntry,
  WeatherSnapshot as PrismaWeatherSnapshot,
} from '@prisma/client'
import type { FastifyBaseLogger } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { isRecordNotFoundError } from '../../../core/errors/prisma-error'
import { UserRepository } from '../../auth/repositories/user.repository'
import { getCachedWeatherSnapshot } from '../../../services/weather/weather-cache'
import { MoodEntryInclude, MoodEntryRepository } from '../repositories/mood-entry.repository'
import { MoodEntry, UpdateMoodEntryInput } from '../schemas/mood-entry.schema'
import {
  resolveDayRange,
  utcOffsetSecondsOfDayRange,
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
import { boundedPlaceCompletion, writtenWhereFields } from './_written-where'
import { keepsStoredReflection } from './_legacy-reflection'
import { screenSelfHarm } from '../../../services/ai/moderation-client'
import { ReleaseQuotedEchoesUseCase } from '../../insights/use-cases/release-quoted-echoes.use-case'
import { refreshMentionSpans } from '../../day-page/use-cases/refresh-mention-spans'
import { RequestFirstWordsReadingUseCase } from '../../insights/use-cases/request-first-words-reading.use-case'
import { mindsetTimeOfDayFromOffset } from '../../insights/use-cases/_mindset-prompt'

const CLOCK_SKEW_TOLERANCE_MS = 5 * 60 * 1000
const SCREENING_TIMEOUT_MS = 5000

type MoodEntryWithWeather = PrismaMoodEntry & {
  weatherSnapshot?: PrismaWeatherSnapshot | null
}

type MoodEntryUpdateData = Parameters<MoodEntryRepository['update']>[0]['data']

const isBlank = (text: string): boolean => text.trim().length === 0

export class UpdateMoodEntryUseCase {
  private readonly moodEntryRepository = new MoodEntryRepository()
  private readonly userRepository = new UserRepository()
  private readonly releaseQuotedEchoes = new ReleaseQuotedEchoesUseCase()
  private readonly requestFirstWordsReading = new RequestFirstWordsReadingUseCase()

  execute = async (
    userId: string,
    entryId: string,
    payload: UpdateMoodEntryInput,
    range?: DayRangeInput,
    log?: FastifyBaseLogger,
    clientSendsUntruncatedReflection = false,
    astrologyCapable = true,
  ): Promise<MoodEntry> => {
    const decoded = Value.Decode(UpdateMoodEntryInput, payload)

    const hasIntensity = decoded.intensity !== undefined
    const hasDescriptor = decoded.descriptor !== undefined
    const reflectionText = decoded.reflection
    const hasReflection = reflectionText !== undefined
    const reanchorCoords = boundedWeatherCoords(decoded.weatherLat, decoded.weatherLng)
    const moodSlot = hasDescriptor
      ? (decoded.moodSlot ?? moodSlotFromDescriptor(decoded.descriptor as string) ?? null)
      : decoded.moodSlot
    const completedPlace = boundedPlaceCompletion(decoded)
    if (!hasIntensity && !hasDescriptor && !hasReflection && !reanchorCoords && !completedPlace) {
      throw new DomainError({
        code: 'EMPTY_UPDATE',
        message: 'No fields provided to update.',
        statusCode: StatusCodes.BAD_REQUEST,
      })
    }

    const existing = (await this.moodEntryRepository.getUnique({
      where: { id: entryId },
      include: MoodEntryInclude,
    })) as MoodEntryWithWeather | null

    if (!existing || existing.userId !== userId) {
      throw new DomainError({
        code: 'NOT_FOUND',
        message: 'Entry not found.',
        statusCode: StatusCodes.NOT_FOUND,
      })
    }

    const dayRange = resolveDayRange(range)
    const { start, end } = dayRange
    const now = Date.now()
    const windowContainsNow =
      now >= start.getTime() - CLOCK_SKEW_TOLERANCE_MS &&
      now < end.getTime() + CLOCK_SKEW_TOLERANCE_MS
    const entryInWindow =
      existing.capturedAt >= start && existing.capturedAt < end
    if (!windowContainsNow || !entryInWindow) {
      throw new DomainError({
        code: 'PAST_ENTRY_LOCKED',
        message: 'Past entries cannot be edited.',
        statusCode: StatusCodes.FORBIDDEN,
      })
    }

    const isPlaceCompletionOnly =
      completedPlace !== null && !hasIntensity && !hasDescriptor && !hasReflection && !reanchorCoords
    if (isPlaceCompletionOnly) {
      if (existing.weatherSnapshot?.isLiveAnchored !== true || existing.placeLabel != null) {
        throw new DomainError({
          code: 'PLACE_NOT_COMPLETABLE',
          message: 'This entry cannot take a place afterwards.',
          statusCode: StatusCodes.CONFLICT,
        })
      }
      const row = await this.moodEntryRepository.update({
        where: { id: entryId },
        data: completedPlace,
        include: MoodEntryInclude,
      })
      return encodeMoodEntry(row)
    }

    if (reanchorCoords && existing.weatherSnapshot?.isLiveAnchored === true) {
      throw new DomainError({
        code: 'ANCHOR_LOCKED',
        message: 'This entry is already anchored to a live reading.',
        statusCode: StatusCodes.CONFLICT,
      })
    }

    const weather = reanchorCoords
      ? await getCachedWeatherSnapshot(reanchorCoords.lat, reanchorCoords.lng, log)
      : null
    if (reanchorCoords && !weather) {
      throw new DomainError({
        code: 'WEATHER_UNAVAILABLE',
        message: 'The sky could not be read from there.',
        statusCode: StatusCodes.BAD_GATEWAY,
      })
    }

    const reanchoredSnapshot = weather
      ? weatherSnapshotFields(weather, {
          isReplayFetched: isWeatherFetchedAfterCapture(existing.capturedAt),
          isLiveAnchored: isFinalLiveAnchor(reanchorCoords, decoded.weatherFixAgeMs),
        })
      : null

    const keepsReflection =
      reflectionText !== undefined &&
      keepsStoredReflection({
        stored: existing.reflection,
        incoming: reflectionText,
        clientSendsUntruncatedReflection,
      })
    if (keepsReflection) {
      log?.info(
        {
          event: 'mood-entry.reflection.legacy-cut-kept',
          storedLength: existing.reflection.length,
          incomingLength: reflectionText.length,
        },
        'A cut reflection arrived for a longer stored one; the stored text stands',
      )
    }

    const writtenReflection =
      reflectionText !== undefined && !keepsReflection ? reflectionText : null
    const aiReflectionsOn =
      writtenReflection !== null && (await this.aiReflectionsEnabledFor(userId))
    const reflectionPatch =
      writtenReflection !== null
        ? {
            reflection: writtenReflection,
            ...(aiReflectionsOn
              ? await this.resolveSafetyFlagPatch(writtenReflection, log)
              : {}),
          }
        : {}
    const bringsFirstWords =
      aiReflectionsOn && isBlank(existing.reflection) && !isBlank(writtenReflection ?? '')

    const { row, claimedFirstWords } = await this.writeEntry(
      entryId,
      bringsFirstWords ? existing.reflection : null,
      {
        ...(hasIntensity ? { intensity: decoded.intensity } : {}),
        ...(hasDescriptor ? { descriptor: decoded.descriptor, moodSlot } : {}),
        ...(!hasDescriptor && moodSlot !== undefined ? { moodSlot } : {}),
        ...reflectionPatch,
        ...(reanchoredSnapshot
          ? {
              ...writtenWhereFields(reanchorCoords, decoded),
              weatherSnapshot: {
                upsert: { create: reanchoredSnapshot, update: reanchoredSnapshot },
              },
            }
          : {}),
      },
    )

    if ('reflection' in reflectionPatch) {
      await this.releaseEchoesOf(userId, row, log)
      await refreshMentionSpans({ moodEntryId: row.id, log })
    }

    if (claimedFirstWords && aiReflectionsOn) {
      await this.requestReadingForFirstWords(userId, row, dayRange, astrologyCapable, log)
    }

    return encodeMoodEntry(row)
  }

  private requestReadingForFirstWords = async (
    userId: string,
    row: Pick<PrismaMoodEntry, 'id' | 'capturedAt' | 'safetyFlag'>,
    dayRange: { start: Date; end: Date },
    astrologyCapable: boolean,
    log?: FastifyBaseLogger,
  ): Promise<void> => {
    try {
      await this.requestFirstWordsReading.execute({
        userId,
        moodEntryId: row.id,
        safetyFlagged: row.safetyFlag,
        timeOfDay: mindsetTimeOfDayFromOffset(row.capturedAt, utcOffsetSecondsOfDayRange(dayRange)),
        astrologyCapable,
        log,
      })
    } catch (err) {
      log?.warn(
        { err, event: 'ai.reading.first_words_request_failed', moodEntryId: row.id },
        'First-words reading request failed',
      )
    }
  }

  private writeEntry = async (
    entryId: string,
    replacedEmptyReflection: string | null,
    data: MoodEntryUpdateData,
  ) => {
    if (replacedEmptyReflection === null) {
      const row = await this.moodEntryRepository.update({
        where: { id: entryId },
        data,
        include: MoodEntryInclude,
      })
      return { row, claimedFirstWords: false } as const
    }
    try {
      const row = await this.moodEntryRepository.update({
        where: { id: entryId, reflection: replacedEmptyReflection, firstWordsReadingAt: null },
        data: { ...data, firstWordsReadingAt: new Date() },
        include: MoodEntryInclude,
      })
      return { row, claimedFirstWords: true } as const
    } catch (error) {
      if (!isRecordNotFoundError(error)) throw error
      const row = await this.moodEntryRepository.update({
        where: { id: entryId },
        data,
        include: MoodEntryInclude,
      })
      return { row, claimedFirstWords: false } as const
    }
  }

  private releaseEchoesOf = async (
    userId: string,
    row: Pick<PrismaMoodEntry, 'id' | 'reflection' | 'safetyFlag'>,
    log?: FastifyBaseLogger,
  ): Promise<void> => {
    try {
      await this.releaseQuotedEchoes.execute({
        userId,
        moodEntryId: row.id,
        source: { reflection: row.reflection, safetyFlag: row.safetyFlag },
        log,
      })
    } catch (err) {
      log?.warn({ err, event: 'ai.reading.echo_release_failed', moodEntryId: row.id }, 'Quoted-sentence release failed')
    }
  }

  /**
   * With AI reflections off, the screening provider must never see the text, and
   * the stored flag must survive untouched: writing `false` here would clear a
   * crisis flag raised while the switch was still on.
   */
  private aiReflectionsEnabledFor = async (userId: string): Promise<boolean> => {
    const user = await this.userRepository.getUnique({
      where: { id: userId },
      select: { aiReflectionsEnabled: true },
    })
    return user?.aiReflectionsEnabled ?? true
  }

  /**
   * An unavailable verdict leaves the stored flag alone. Writing the screening
   * client's `null` back as `false` would clear a crisis flag raised by an
   * earlier successful screening every time the provider is down, and the
   * support surfaces read that flag alone.
   */
  private resolveSafetyFlagPatch = async (
    reflectionText: string,
    log?: FastifyBaseLogger,
  ): Promise<{ safetyFlag?: boolean }> => {
    if (reflectionText.trim().length === 0) return { safetyFlag: false }
    const verdict = await screenSelfHarm(
      reflectionText,
      AbortSignal.timeout(SCREENING_TIMEOUT_MS),
      log,
    )
    return verdict === null ? {} : { safetyFlag: verdict }
  }
}
