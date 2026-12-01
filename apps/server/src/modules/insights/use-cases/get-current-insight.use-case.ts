import type { InsightItem as PrismaInsightItem } from '@prisma/client'
import { effectiveAstrologyEnabled } from '@tides/astro'
import { UserRepository } from '../../auth/repositories/user.repository'
import { effectiveIsPremium, PREMIUM_SELECT } from '../../../services/tides-plus/effective-premium'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import { InsightItem } from '../schemas/insight.schema'
import {
  ComputeCurrentInsightsUseCase,
  localStartOfDay,
  resolveResolverTier,
} from './compute-current-insights.use-case'
import { encodeInsight } from './_encode-insight'
import { currentLocalWeek } from './_local-week'
import { normalizeLocale } from '@tides/translations'

const PREMIUM_CADENCES = ['weekly', 'horoscope', 'natal-story'] as const
const isPremiumCadence = (cadence: string): boolean =>
  (PREMIUM_CADENCES as readonly string[]).includes(cadence)

const isDayCacheRow = (row: PrismaInsightItem): boolean =>
  row.cadence === 'daily' && row.source === 'canned' && row.moodEntryId === null

const isWrittenWithoutAstrologyLayer = (row: PrismaInsightItem): boolean => {
  const ctx = row.contextJson as { astrologyLayer?: unknown } | null
  if (ctx === null || typeof ctx !== 'object') return false
  return ctx.astrologyLayer === false
}

const isWrittenWithAstrologyLayer = (row: PrismaInsightItem): boolean => {
  const ctx = row.contextJson as { astrologyLayer?: unknown } | null
  if (ctx === null || typeof ctx !== 'object') return false
  return ctx.astrologyLayer === true
}

const resolverTierOf = (row: PrismaInsightItem): string | null => {
  const ctx = row.contextJson as { resolverTier?: unknown } | null
  if (ctx === null || typeof ctx !== 'object') return null
  const tier = (ctx as { resolverTier?: unknown }).resolverTier
  return typeof tier === 'string' ? tier : null
}

export class GetCurrentInsightUseCase {
  private readonly userRepository = new UserRepository()
  private readonly insightRepository = new InsightItemRepository()
  private readonly computeCurrentInsights = new ComputeCurrentInsightsUseCase()

  execute = async (
    userId: string,
    requestedLocale?: string,
    cadence?: 'daily' | 'weekly' | 'horoscope' | 'natal-story',
    astrologyCapable = true,
  ): Promise<InsightItem | null> => {
    const user = await this.userRepository.getUnique({
      where: { id: userId },
      select: {
        language: true,
        locationLat: true,
        locationLng: true,
        astrologyEnabled: true,
        birthDate: true,
        birthTime: true,
        birthPlace: true,
        birthPlaceLat: true,
        birthPlaceLng: true,
        ...PREMIUM_SELECT,
      },
    })
    if (!user) return null

    const premium = effectiveIsPremium(user)

    if (cadence !== undefined && isPremiumCadence(cadence) && !premium) return null
    if (!astrologyCapable && (cadence === 'horoscope' || cadence === 'natal-story')) return null

    if (cadence === undefined || cadence === 'daily') {
      await this.computeCurrentInsights.execute(userId, requestedLocale, undefined, astrologyCapable)
    }

    const locale = normalizeLocale(requestedLocale ?? user.language)

    const tier = resolveResolverTier(premium)
    const civilDayStart = localStartOfDay(
      new Date(),
      user.locationLat ?? null,
      user.locationLng ?? null,
    )

    const withoutDayCache = astrologyCapable
      ? {}
      : { NOT: { cadence: 'daily', source: 'canned', moodEntryId: null } }

    const cadenceWhere =
      cadence === 'horoscope'
        ? {
            cadence: 'horoscope',
            weeklyWindowKey: `${currentLocalWeek(new Date(), user.locationLat, user.locationLng).windowKey}|${locale}`,
          }
        : cadence
          ? { cadence, ...withoutDayCache }
          : {
              cadence: premium ? { notIn: ['natal-story', 'horoscope'] } : 'daily',
              OR: [
                ...(astrologyCapable ? [{ cadence: 'weekly' }] : []),
                { moodEntryId: { not: null } },
                ...(astrologyCapable
                  ? [
                      {
                        cadence: 'daily',
                        source: 'canned',
                        moodEntryId: null,
                        createdAt: { gte: civilDayStart },
                      },
                    ]
                  : []),
              ],
            }

    const firstRow = await this.insightRepository.getOne({
      where: { userId, locale, ...cadenceWhere },
      orderBy: { createdAt: 'desc' },
    })
    const weeklyShadowsDaily =
      cadence === undefined &&
      firstRow?.cadence === 'weekly' &&
      isWrittenWithAstrologyLayer(firstRow) &&
      !effectiveAstrologyEnabled(user)
    const row = weeklyShadowsDaily
      ? await this.insightRepository.getOne({
          where: { userId, locale, ...cadenceWhere, NOT: { cadence: 'weekly' } },
          orderBy: { createdAt: 'desc' },
        })
      : firstRow
    if (!row) return null
    if (!astrologyCapable && row.cadence === 'weekly' && !isWrittenWithoutAstrologyLayer(row)) return null
    if (row.cadence === 'weekly' && isWrittenWithAstrologyLayer(row) && !effectiveAstrologyEnabled(user)) return null
    if (isPremiumCadence(row.cadence) && !premium) return null
    if (isDayCacheRow(row) && resolverTierOf(row) !== tier) return null
    return encodeInsight(row)
  }
}
