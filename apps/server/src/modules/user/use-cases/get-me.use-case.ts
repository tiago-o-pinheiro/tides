import { Value } from '@sinclair/typebox/value'
import { normalizeLocale } from '@tides/translations'
import { effectiveAstrologyEnabled } from '@tides/astro'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
// TODO: relocate UserRepository to a shared `apps/server/src/repositories/`
// (or similar) when we touch persistence layout next.
import { UserRepository } from '../../auth/repositories/user.repository'
import { awarenessMeFields } from '../../awareness/adapters/awareness-me.adapter'
import { voiceMeFields } from '../../voice/adapters/voice-me.adapter'
import { termsMeFields } from '../adapters/terms-me.adapter'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { tidesPlusConfig } from '../../../services/tides-plus/config'
import { questionsConfig } from '../../../services/questions/config'
import { effectiveIsPremium } from '../../../services/tides-plus/effective-premium'
import { UserPublic } from '../schemas/user.schema'

export class GetMeUseCase {
  private readonly userRepository = new UserRepository()
  private readonly moodEntryRepository = new MoodEntryRepository()

  execute = async (userId: string): Promise<UserPublic> => {
    const user = await this.userRepository.getUnique({ where: { id: userId } })
    if (!user) {
      throw new DomainError({
        code: 'USER_NOT_FOUND',
        message: 'Your account could not be found.',
        statusCode: StatusCodes.NOT_FOUND,
      })
    }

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
      natalChart: (user.natalChart as Record<string, unknown> | null) ?? null,
      name: user.name ?? null,
      onboardedAt: user.onboardedAt ? user.onboardedAt.toISOString() : null,
      aiReflectionsEnabled: user.aiReflectionsEnabled,
      resurfacingEnabled: user.resurfacingEnabled ?? true,
      astrologyEnabled: effectiveAstrologyEnabled(user),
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
