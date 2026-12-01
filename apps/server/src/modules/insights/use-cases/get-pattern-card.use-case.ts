import type { Prisma, InsightItem as PrismaInsightItem } from '@prisma/client'
import { normalizeLocale } from '@tides/translations'
import { getPatternCopy, type PatternTier } from '@tides/patterns'
import { effectiveAstrologyEnabled } from '@tides/astro'
import { UserRepository } from '../../auth/repositories/user.repository'
import { effectiveIsPremium, PREMIUM_SELECT } from '../../../services/tides-plus/effective-premium'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import type { InsightItem } from '../schemas/insight.schema'
import { encodeInsight } from './_encode-insight'
import { applySignInterpolation, patternVerdictFromContext } from './_pattern-copy'
import { PATTERN_CARD_LIMIT, PATTERN_COOLDOWN_DAYS } from './dispatch-pattern-if-due.use-case'

const MS_PER_DAY = 24 * 60 * 60 * 1000
const MARKER_STALE_AFTER_MS = PATTERN_COOLDOWN_DAYS * MS_PER_DAY

const activeEventKeyOf = (raw: Prisma.JsonValue | null): string | null => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const obj = raw as Record<string, unknown>
  return typeof obj.activeEventKey === 'string' ? obj.activeEventKey : null
}

const activeEventKeysOf = (raw: Prisma.JsonValue | null): string[] => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return []
  const obj = raw as Record<string, unknown>
  if (Array.isArray(obj.activeEventKeys)) {
    return [...new Set(obj.activeEventKeys.filter((key): key is string => typeof key === 'string'))]
      .slice(0, PATTERN_CARD_LIMIT)
  }
  const legacyKey = activeEventKeyOf(raw)
  return legacyKey === null ? [] : [legacyKey]
}

const eventKeyOf = (raw: Prisma.JsonValue | null): string | null => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const obj = raw as Record<string, unknown>
  return typeof obj.eventKey === 'string' ? obj.eventKey : null
}

const requiredTierOf = (raw: Prisma.JsonValue | null): PatternTier | null => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const obj = raw as Record<string, unknown>
  return obj.requiredTier === 'core' || obj.requiredTier === 'premium' || obj.requiredTier === 'astro'
    ? obj.requiredTier
    : null
}

export class GetPatternCardUseCase {
  private readonly userRepository = new UserRepository()
  private readonly insightRepository = new InsightItemRepository()

  execute = async (
    userId: string,
    requestedLocale?: string,
    astrologyCapable = true,
  ): Promise<InsightItem | null> =>
    (await this.executeMany(userId, requestedLocale, astrologyCapable))[0] ?? null

  executeMany = async (
    userId: string,
    requestedLocale?: string,
    astrologyCapable = true,
  ): Promise<InsightItem[]> => {
    const user = await this.userRepository.getUnique({
      where: { id: userId },
      select: {
        language: true,
        astrologyEnabled: true,
        birthDate: true,
        birthTime: true,
        birthPlace: true,
        birthPlaceLat: true,
        birthPlaceLng: true,
        ...PREMIUM_SELECT,
      },
    })
    if (!user) return []

    const premium = effectiveIsPremium(user)

    const locale = normalizeLocale(requestedLocale ?? user.language)

    const marker = await this.insightRepository.getOne({
      where: { userId, cadence: 'pattern-eval' },
      orderBy: { createdAt: 'desc' },
    })
    if (!marker) return []
    // The marker also anchors the 35-day pattern-repeat cooldown and must
    // never be deleted or rewritten to force freshness — this is a read-side
    // filter only. A marker older than that same window means the user's
    // most recent evaluation predates the cooldown it would need to still be
    // "current," so the card is withheld rather than served stale.
    const freshSince = new Date(Date.now() - MARKER_STALE_AFTER_MS)
    if (marker.createdAt < freshSince) return []
    const activeEventKeys = activeEventKeysOf(marker.contextJson)
    if (activeEventKeys.length === 0) return []

    const candidates = await this.insightRepository.getMany({
      where: { userId, cadence: 'pattern', createdAt: { gte: freshSince } },
      orderBy: { createdAt: 'desc' },
    })
    const cards: InsightItem[] = []
    for (const activeEventKey of activeEventKeys) {
      const row = candidates.find((candidate) => eventKeyOf(candidate.contextJson) === activeEventKey)
      if (!row) continue

      const requiredTier = requiredTierOf(row.contextJson)
      if (requiredTier !== 'core' && !premium) continue
      if (requiredTier === 'astro' && !(astrologyCapable && effectiveAstrologyEnabled(user))) continue
      if (!astrologyCapable && requiredTier !== 'core' && requiredTier !== 'premium') continue

      const verdict = patternVerdictFromContext(row.contextJson)
      const copy = verdict ? getPatternCopy(verdict, locale) : undefined

      if (verdict && copy) {
        const finalCopy = applySignInterpolation(copy, verdict, locale)
        if (!finalCopy) continue
        const synthetic: PrismaInsightItem = {
          ...row,
          locale,
          title: finalCopy.title,
          body: finalCopy.body,
        }
        cards.push(encodeInsight(synthetic))
      } else if (row.locale === locale) {
        cards.push(encodeInsight(row))
      }
    }
    return cards
  }
}
