import { Value } from '@sinclair/typebox/value'
import { snapToGrid } from '@tides/models'
import { normalizeLocale } from '@tides/translations'
import {
  effectiveAstrologyEnabled,
  isValidBirthDate,
  normalizeBirthTime,
} from '@tides/astro'
import { StatusCodes } from 'http-status-codes'
import type { FastifyBaseLogger } from 'fastify'
import { DomainError } from '../../../core/errors/domain-error'
import { UserRepository } from '../../auth/repositories/user.repository'
import { InsightItemRepository } from '../../insights/repositories/insight-item.repository'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { tidesPlusConfig } from '../../../services/tides-plus/config'
import { questionsConfig } from '../../../services/questions/config'
import { effectiveIsPremium } from '../../../services/tides-plus/effective-premium'
import { awarenessMeFields } from '../../awareness/adapters/awareness-me.adapter'
import { voiceMeFields } from '../../voice/adapters/voice-me.adapter'
import { termsMeFields } from '../adapters/terms-me.adapter'
import { UpdateMeInput, UserPublic } from '../schemas/user.schema'
import { RegenerateNatalChartUseCase } from './regenerate-natal-chart.use-case'
import { snapProfileCoords } from './_snap-profile-coords'

const NATAL_STORY_CADENCE = 'natal-story'

const snappedOrNull = (degrees: number | null | undefined): number | null =>
  typeof degrees === 'number' ? snapToGrid(degrees) : null

export class UpdateMeUseCase {
  private readonly userRepository = new UserRepository()
  private readonly insightRepository = new InsightItemRepository()
  private readonly moodEntryRepository = new MoodEntryRepository()
  private readonly regenerateNatalChartUseCase = new RegenerateNatalChartUseCase()

  execute = async (
    userId: string,
    input: UpdateMeInput,
    log?: FastifyBaseLogger | undefined,
  ): Promise<UserPublic> => {
    const decoded = snapProfileCoords(Value.Decode(UpdateMeInput, input))

    if (
      decoded.birthDate !== undefined &&
      decoded.birthDate !== null &&
      decoded.birthDate !== '' &&
      !isValidBirthDate(decoded.birthDate)
    ) {
      throw new DomainError({
        code: 'INVALID_BIRTH_DATE',
        message: 'Birth date must be a real date that is not in the future.',
        statusCode: StatusCodes.BAD_REQUEST,
      })
    }

    const normalizedBirthTime =
      decoded.birthTime === undefined || decoded.birthTime === null
        ? decoded.birthTime
        : normalizeBirthTime(decoded.birthTime)
    if (decoded.birthTime !== undefined && decoded.birthTime !== null && normalizedBirthTime === null) {
      throw new DomainError({
        code: 'INVALID_BIRTH_TIME',
        message: 'Birth time must use a valid 24-hour clock time.',
        statusCode: StatusCodes.BAD_REQUEST,
      })
    }

    const birthPlaceChange =
      decoded.birthPlace !== undefined ||
      decoded.birthPlaceLat !== undefined ||
      decoded.birthPlaceLng !== undefined

    const needsCurrentUser =
      birthPlaceChange ||
      decoded.birthDate !== undefined ||
      decoded.birthTime !== undefined
    const current = needsCurrentUser
      ? await this.userRepository.getUnique({ where: { id: userId } })
      : null

    // A blank birthPlace is the explicit withdrawal path (settings-list's
    // birth-data removal) — the lock exists to stop a locked place being
    // *replaced*, never to trap a user who wants it *cleared*. The label is
    // the only reliable signal: Fastify's ajv coerces a JSON `null` to `''`
    // for the string branch of the union and to `0` for the number branches,
    // so a wire null and an empty string are indistinguishable here, and
    // `birthPlaceLat: null` arrives as a valid-looking `0`. Coordinates
    // therefore cannot be trusted to prove a clear; they are forced null
    // below instead, which also closes the "new coordinates under a blank
    // label" hole the coordinate check was written to guard.
    const isClearingBirthPlace =
      decoded.birthPlace !== undefined && (decoded.birthPlace ?? '').trim().length === 0

    if (birthPlaceChange && !isClearingBirthPlace) {
      if (
        typeof current?.birthPlace === 'string' &&
        current.birthPlace.length > 0
      ) {
        throw new DomainError({
          code: 'BIRTH_DATA_LOCKED',
          message: 'Birth place cannot be changed once set.',
          statusCode: StatusCodes.CONFLICT,
        })
      }
    }

    const nextBirthDate =
      decoded.birthDate === undefined
        ? undefined
        : decoded.birthDate === null || decoded.birthDate === ''
          ? null
          : new Date(decoded.birthDate)

    const birthDateActuallyChanged =
      nextBirthDate !== undefined &&
      (current?.birthDate?.getTime() ?? null) !== (nextBirthDate?.getTime() ?? null)
    const birthTimeActuallyChanged =
      normalizedBirthTime !== undefined && (current?.birthTime ?? null) !== normalizedBirthTime
    const birthPlaceCoordsActuallyChanged =
      (decoded.birthPlaceLat !== undefined &&
        snappedOrNull(current?.birthPlaceLat) !== decoded.birthPlaceLat) ||
      (decoded.birthPlaceLng !== undefined &&
        snappedOrNull(current?.birthPlaceLng) !== decoded.birthPlaceLng)
    const birthDataActuallyChanged =
      birthDateActuallyChanged || birthTimeActuallyChanged || birthPlaceCoordsActuallyChanged

    const hasLat = decoded.locationLat !== undefined
    const hasLng = decoded.locationLng !== undefined
    if (hasLat !== hasLng) {
      throw new DomainError({
        code: 'LOCATION_COORDS_PAIRED',
        message: 'Latitude and longitude must be sent together.',
        statusCode: StatusCodes.BAD_REQUEST,
      })
    }
    if (
      hasLat &&
      hasLng &&
      (decoded.locationLat === null) !== (decoded.locationLng === null)
    ) {
      throw new DomainError({
        code: 'LOCATION_COORDS_PAIRED',
        message: 'Latitude and longitude must both be set or both be cleared.',
        statusCode: StatusCodes.BAD_REQUEST,
      })
    }

    const data: Record<string, unknown> = {}
    if (decoded.language !== undefined) data.language = normalizeLocale(decoded.language)
    if (decoded.theme !== undefined) data.theme = decoded.theme
    if (decoded.locationLabel !== undefined) data.locationLabel = decoded.locationLabel
    if (decoded.locationLat !== undefined) data.locationLat = decoded.locationLat
    if (decoded.locationLng !== undefined) data.locationLng = decoded.locationLng
    if (nextBirthDate !== undefined) {
      data.birthDate = nextBirthDate
    }
    if (decoded.name !== undefined) {
      if (decoded.name === null) {
        data.name = null
      } else {
        const trimmed = decoded.name.trim()
        data.name = trimmed.length === 0 ? null : trimmed
      }
    }
    if (normalizedBirthTime !== undefined) data.birthTime = normalizedBirthTime
    const hasBirthLat = decoded.birthPlaceLat !== undefined
    const hasBirthLng = decoded.birthPlaceLng !== undefined
    if (hasBirthLat !== hasBirthLng) {
      throw new DomainError({
        code: 'BIRTH_COORDS_PAIRED',
        message: 'birthPlaceLat and birthPlaceLng must be sent together.',
        statusCode: StatusCodes.BAD_REQUEST,
      })
    }
    if (decoded.birthPlace !== undefined) {
      const trimmedBirthPlace = decoded.birthPlace?.trim() ?? ''
      data.birthPlace = trimmedBirthPlace.length > 0 ? trimmedBirthPlace : null
    }
    if (decoded.birthPlaceLat !== undefined) data.birthPlaceLat = decoded.birthPlaceLat
    if (decoded.birthPlaceLng !== undefined) data.birthPlaceLng = decoded.birthPlaceLng
    if (isClearingBirthPlace) {
      data.birthPlaceLat = null
      data.birthPlaceLng = null
    }
    if (decoded.onboardedAt === true) {
      data.onboardedAt = new Date()
    }
    if (decoded.aiReflectionsEnabled !== undefined)
      data.aiReflectionsEnabled = decoded.aiReflectionsEnabled
    if (decoded.resurfacingEnabled !== undefined)
      data.resurfacingEnabled = decoded.resurfacingEnabled
    if (decoded.astrologyEnabled !== undefined)
      data.astrologyEnabled = decoded.astrologyEnabled
    if (decoded.dreamJournalEnabled !== undefined)
      data.dreamJournalEnabled = decoded.dreamJournalEnabled
    const clearsRequiredBirthData =
      decoded.birthDate === null ||
      decoded.birthDate === '' ||
      normalizedBirthTime === null ||
      decoded.birthPlace === null ||
      decoded.birthPlace?.trim() === '' ||
      decoded.birthPlaceLat === null ||
      decoded.birthPlaceLng === null
    if (clearsRequiredBirthData) data.astrologyEnabled = false
    if (decoded.reflectionLens !== undefined) data.reflectionLens = decoded.reflectionLens

    const user = await this.userRepository.update({
      where: { id: userId },
      data,
    })

    if (birthDataActuallyChanged) {
      // Any of birthDate, birthTime, or birthPlace reshapes the natal chart
      // (Ascendant, houses) — the stored story was written against the chart
      // before this change, so it is now describing a chart that no longer
      // exists and must be re-earned, not kept.
      await this.insightRepository.deleteMany({
        where: { userId: user.id, cadence: NATAL_STORY_CADENCE },
      })
    }

    const birthFieldChanged =
      'birthDate' in data ||
      'birthTime' in data ||
      'birthPlace' in data ||
      'birthPlaceLat' in data ||
      'birthPlaceLng' in data
    const regeneratedChart = birthFieldChanged
      ? await this.regenerateNatalChartUseCase.execute({
          userId: user.id,
          birthDate: user.birthDate ?? null,
          birthTime: user.birthTime ?? null,
          birthPlace: user.birthPlace ?? null,
          birthPlaceLat: user.birthPlaceLat ?? null,
          birthPlaceLng: user.birthPlaceLng ?? null,
        })
      : ((user.natalChart as Record<string, unknown> | null) ?? null)

    const astrologyEnabled = effectiveAstrologyEnabled(user)

    const entryCount = await this.moodEntryRepository.count({ where: { userId } })

    return Value.Encode(UserPublic, {
      id: user.id,
      email: user.email,
      language: normalizeLocale(user.language),
      theme: user.theme,
      createdAt: user.createdAt.toISOString(),
      locationLabel: user.locationLabel ?? null,
      locationLat: user.locationLat ?? null,
      locationLng: user.locationLng ?? null,
      birthDate: user.birthDate ? user.birthDate.toISOString().slice(0, 10) : null,
      birthTime: user.birthTime ?? null,
      birthPlace: user.birthPlace ?? null,
      birthPlaceLat: user.birthPlaceLat ?? null,
      birthPlaceLng: user.birthPlaceLng ?? null,
      natalChart: (regeneratedChart as Record<string, unknown> | null) ?? null,
      name: user.name ?? null,
      onboardedAt: user.onboardedAt ? user.onboardedAt.toISOString() : null,
      aiReflectionsEnabled: user.aiReflectionsEnabled,
      resurfacingEnabled: user.resurfacingEnabled ?? true,
      astrologyEnabled,
      dreamJournalEnabled: user.dreamJournalEnabled,
      ...awarenessMeFields(user),
      ...termsMeFields(user),
      isPremium: effectiveIsPremium(user),
      trialEndsAt: user.trialEndsAt ? user.trialEndsAt.toISOString() : null,
      paywallEnabled: tidesPlusConfig.paywallEnabled(),
      questionsEnabled: questionsConfig.enabled(),
      ...voiceMeFields(user),
      entryCount,
      reflectionLens: user.reflectionLens ?? 'gestalt',
    })
  }
}
