import type { FastifyBaseLogger } from 'fastify'
import type { Prisma } from '@prisma/client'
import {
  effectiveAstrologyEnabled,
  getNatalChartFromBirthData,
  isFullNatalChart,
  type NatalChart,
} from '@tides/astro'
import { normalizeLocale, type SupportedLocale } from '@tides/translations'
import { UserRepository } from '../../auth/repositories/user.repository'
import { effectiveIsPremium } from '../../../services/tides-plus/effective-premium'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import { getNatalStory } from '../../../services/ai/get-natal-story'
import { buildNatalSummary } from '../../../services/ai/build-natal-prompt'
import { RateLimitedError } from '../../../services/ai/errors'
import { isUniqueConstraintError } from '../../../core/errors/prisma-error'
import { InsightItem } from '../schemas/insight.schema'
import { encodeInsight } from './_encode-insight'

const NATAL_STORY_CADENCE = 'natal-story'
const natalStoryWindowKey = (locale: SupportedLocale): string => `natal|${locale}`

const hasFullNatalStoryContext = (raw: Prisma.JsonValue): boolean =>
  typeof raw === 'object' &&
  raw !== null &&
  !Array.isArray(raw) &&
  (raw as Record<string, unknown>)['tier'] === 'full'

type NatalStoryUser = {
  language: string
  isPremium: boolean
  trialEndsAt: Date | null
  foundingMember: boolean
  natalChart: Prisma.JsonValue | null
  astrologyEnabled: boolean
  birthDate: Date | null
  birthTime: string | null
  birthPlace: string | null
  birthPlaceLat: number | null
  birthPlaceLng: number | null
}

const natalChartOf = (raw: Prisma.JsonValue | null): NatalChart | null =>
  isFullNatalChart(raw) ? raw : null

/**
 * Generates the once-per-user premium natal story and persists it as an
 * InsightItem (cadence `natal-story`). The stored row IS the once-only guard:
 * a second call finds it and returns it without a second generation, backed at
 * the DB by the existing @@unique([userId, cadence, weeklyWindowKey]) with a
 * per-locale window key (`natal|<locale>`), so a user gets one native story
 * per language. Free users short-circuit before any OpenAI call and read
 * the client's canned natal lines. Fired opportunistically (birth-data save and
 * the fetch path) — never on a cron, mirroring the horoscope demand-spread.
 */
export class DispatchNatalStoryUseCase {
  private readonly userRepository = new UserRepository()
  private readonly insightRepository = new InsightItemRepository()

  execute = async (
    userId: string,
    requestedLocale?: string,
    log?: FastifyBaseLogger | undefined,
    astrologyCapable = true,
  ): Promise<InsightItem | null> => {
    if (!astrologyCapable) return null

    const user = (await this.userRepository.getUnique({
      where: { id: userId },
      select: {
        language: true,
        isPremium: true,
        trialEndsAt: true,
        foundingMember: true,
        natalChart: true,
        astrologyEnabled: true,
        birthDate: true,
        birthTime: true,
        birthPlace: true,
        birthPlaceLat: true,
        birthPlaceLng: true,
      },
    })) as NatalStoryUser | null
    if (!user) return null

    if (!effectiveIsPremium(user)) return null
    if (!effectiveAstrologyEnabled(user)) return null

    const locale = normalizeLocale(requestedLocale ?? user.language)
    const windowKey = natalStoryWindowKey(locale)

    const existing = await this.insightRepository.getOne({
      where: { userId, cadence: NATAL_STORY_CADENCE, weeklyWindowKey: windowKey },
    })
    if (existing && hasFullNatalStoryContext(existing.contextJson)) {
      return encodeInsight(existing)
    }

    const chart = natalChartOf(user.natalChart) ?? getNatalChartFromBirthData(user)
    if (!chart) return null
    const summary = buildNatalSummary(chart)
    if (!summary) return null
    if (summary.tier !== 'full') return null

    let result
    try {
      result = await getNatalStory({ summary, locale }, log)
    } catch (err) {
      if (err instanceof RateLimitedError) return null
      throw err
    }
    if (!result) return null

    log?.info(
      `[ai:natal-story] ai tier=${summary.tier} aspects=${summary.aspects.length} locale=${locale}`,
    )

    if (existing) {
      const updated = await this.insightRepository.update({
        where: { id: existing.id },
        data: {
          source: 'ai',
          locale,
          title: result.title,
          body: result.body,
          contextJson: summary as unknown as Prisma.InputJsonValue,
        },
      })
      return encodeInsight(updated)
    }

    try {
      const row = await this.insightRepository.create({
        data: {
          userId,
          moodEntryId: null,
          cadence: NATAL_STORY_CADENCE,
          source: 'ai',
          locale,
          title: result.title,
          body: result.body,
          weeklyWindowKey: windowKey,
          contextJson: summary as unknown as Prisma.InputJsonValue,
        },
      })
      return encodeInsight(row)
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        const winner = await this.insightRepository.getOne({
          where: { userId, cadence: NATAL_STORY_CADENCE, weeklyWindowKey: windowKey },
        })
        return winner && hasFullNatalStoryContext(winner.contextJson)
          ? encodeInsight(winner)
          : null
      }
      throw error
    }
  }
}
