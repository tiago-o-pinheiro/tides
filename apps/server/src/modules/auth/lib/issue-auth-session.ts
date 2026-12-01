import type { User } from '@prisma/client'
import { normalizeLocale } from '@tides/translations'
import { effectiveAstrologyEnabled } from '@tides/astro'
import { REFRESH_TOKEN_TTL_SECONDS } from '../../../services/auth/config'
import { signAccessToken, signRefreshToken } from '../../../services/auth/jwt'
import { tidesPlusConfig } from '../../../services/tides-plus/config'
import { questionsConfig } from '../../../services/questions/config'
import { effectiveIsPremium } from '../../../services/tides-plus/effective-premium'
import { awarenessMeFields } from '../../awareness/adapters/awareness-me.adapter'
import { voiceMeFields } from '../../voice/adapters/voice-me.adapter'
import { termsMeFields } from '../../user/adapters/terms-me.adapter'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { SessionRepository } from '../repositories/session.repository'
import { AuthSession } from '../schemas/auth.schema'

const sessionRepository = new SessionRepository()
const moodEntryRepository = new MoodEntryRepository()

// Every sign-in provider returns the AuthSession built here, so no provider can
// drift into a shape a shipped client does not already parse.
export const issueAuthSession = async (user: User): Promise<AuthSession> => {
  const { token: refreshToken, hash: refreshTokenHash } = signRefreshToken()
  const refreshExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000)
  await sessionRepository.transaction(async (tx) => {
    await tx.session.create({
      data: { userId: user.id, refreshTokenHash, expiresAt: refreshExpiresAt },
    })
    await tx.user.update({
      where: { id: user.id },
      data: { lastSignedInAt: new Date() },
    })
  })

  const accessToken = await signAccessToken(user.id, user.tokenVersion)
  const entryCount = await moodEntryRepository.count({ where: { userId: user.id } })

  return {
    accessToken,
    refreshToken,
    user: {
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
    },
  }
}
