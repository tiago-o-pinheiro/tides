import { Prisma } from '@prisma/client'
import {
  effectiveAstrologyEnabled,
  getNatalChartFromBirthData,
  isFullNatalChart,
  type NatalChart,
  type TransitSnapshot,
} from '@tides/astro'
import {
  selectActiveInsights,
  type ActiveInsight,
  type ResolverTier,
  type SelectorInput,
} from '@tides/insights'
import type { InsightItem as PrismaInsightItem } from '@prisma/client'
import { isUniqueConstraintError } from '../../../core/errors/prisma-error'
import {
  getCachedMeanNode,
  getCachedMercuryCycle,
  getCachedNearestSyzygy,
  getCachedNextDaySnapshot,
  getCachedTransitSnapshot,
} from '../../../services/astro-cache/sky-cache'
import { UserRepository } from '../../auth/repositories/user.repository'
import { effectiveIsPremium } from '../../../services/tides-plus/effective-premium'
import { GlimpseEventRepository } from '../repositories/glimpse-event.repository'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import { encodeInsight } from './_encode-insight'
import { isBareVerbTitle } from './_insight-title-tripwire'
import type { InsightItem } from '../schemas/insight.schema'
import {
  localCivilDate,
  localCivilDayKey,
  localStartOfDay,
  type CivilDate,
} from './insight-date-math'
import { skyToAbsLongitudes } from './insight-sky-math'
import { detectLunation } from './lunar-node-math'
import { rankInsights, resolveResolverTier, activeHasNatalDepth } from './active-insight-ranking'
import type { SupportedLocale } from './insight-locale'
import { resolveNatalHouseCusps, type UserAstroProfile } from './resolve-natal-house-cusps'
import { gatherRecentInsightSurfaces } from './gather-recent-insight-surfaces'
import { loadInsightComputeContext } from './load-insight-compute-context'

export { localCivilDate, localCivilDayKey, localStartOfDay, type CivilDate }
export { resolveResolverTier, activeHasNatalDepth }

const INSIGHT_CONTEXT_SCHEMA_VERSION = 14

type ComputeCurrentInsightsResult = {
  items: PrismaInsightItem[]
  active: ActiveInsight[]
}

type RecomputeContext = {
  userId: string
  locale: SupportedLocale
  tier: ResolverTier
  realNow: Date
  civilDayStart: Date
  civilDayKey: string
  sky: TransitSnapshot
  currentSignSig: string
  skyLatProvided: boolean
  skyLat: number
  skyLng: number
  user: UserAstroProfile
  astrologyEnabled: boolean
}

const inFlightRecomputes = new Map<string, Promise<ComputeCurrentInsightsResult>>()

const ONE_DAY_MS = 24 * 60 * 60 * 1000

/**
 * Ruling 5: the deixis variant rides the same civil day the user is already
 * in (`civilDayStart`, the day-rollover boundary already computed for cache
 * freshness) — no separate timezone lookup for the lunation instant itself.
 */
const lunationDeixis = (civilDayStart: Date, lunationDateUTC: string): 'exact-day' | 'window' => {
  const exactAtMs = Date.parse(lunationDateUTC)
  if (Number.isNaN(exactAtMs)) return 'window'
  const dayStartMs = civilDayStart.getTime()
  return exactAtMs >= dayStartMs && exactAtMs < dayStartMs + ONE_DAY_MS ? 'exact-day' : 'window'
}

export class ComputeCurrentInsightsUseCase {
  private readonly userRepository = new UserRepository()
  private readonly insightRepository = new InsightItemRepository()
  private readonly glimpseEventRepository = new GlimpseEventRepository()

  execute = async (
    userId: string,
    requestedLocale?: string,
    clientTimeZone?: string,
    astrologyCapable = true,
  ): Promise<ComputeCurrentInsightsResult> => {
    const context = await loadInsightComputeContext(
      this.userRepository,
      userId,
      requestedLocale,
      clientTimeZone,
    )
    if (!context) return { items: [], active: [] }
    const {
      user,
      locale,
      realNow,
      civilDayStart,
      civilDayKey,
      skyLatProvided,
      skyLat,
      skyLng,
      sky,
      currentSignSig,
    } = context

    const astrologyEnabled = astrologyCapable && effectiveAstrologyEnabled(user)
    if (!astrologyEnabled) return { items: [], active: [] }

    const tier = resolveResolverTier(effectiveIsPremium(user))

    const cached = await this.insightRepository.findActiveSince(
      userId,
      civilDayStart,
      locale,
    )
    const cacheIsFresh =
      cached.length > 0 &&
      cached.every((row) => {
        const ctx = row.contextJson as
          | {
              schemaVersion?: unknown
              signSig?: unknown
              resolverTier?: unknown
              astrologyEnabled?: unknown
            }
          | null
        if (ctx === null || typeof ctx !== 'object') return false
        const ctxRecord = ctx as {
          schemaVersion?: unknown
          signSig?: unknown
          resolverTier?: unknown
          astrologyEnabled?: unknown
        }
        return (
          ctxRecord.schemaVersion === INSIGHT_CONTEXT_SCHEMA_VERSION &&
          ctxRecord.signSig === currentSignSig &&
          ctxRecord.resolverTier === tier &&
          ctxRecord.astrologyEnabled === astrologyEnabled
        )
      })
    if (cacheIsFresh) {
      return { items: cached, active: [] }
    }

    const flightKey = `${userId}:${locale}:${tier}`
    const inFlight = inFlightRecomputes.get(flightKey)
    if (inFlight) return inFlight

    const flight = this.recompute({
      userId,
      locale,
      tier,
      realNow,
      civilDayStart,
      civilDayKey,
      sky,
      currentSignSig,
      skyLatProvided,
      skyLat,
      skyLng,
      user,
      astrologyEnabled,
    })
    inFlightRecomputes.set(flightKey, flight)
    try {
      return await flight
    } finally {
      inFlightRecomputes.delete(flightKey)
    }
  }

  computeTransient = async (
    userId: string,
    requestedLocale: string | undefined,
    forceTier: ResolverTier,
  ): Promise<{ items: InsightItem[]; active: ActiveInsight[] }> => {
    const context = await loadInsightComputeContext(
      this.userRepository,
      userId,
      requestedLocale,
    )
    if (!context) return { items: [], active: [] }
    const {
      user,
      locale,
      realNow,
      civilDayStart,
      civilDayKey,
      skyLatProvided,
      skyLat,
      skyLng,
      sky,
      currentSignSig,
    } = context

    const astrologyEnabled = effectiveAstrologyEnabled(user)
    if (!astrologyEnabled) return { items: [], active: [] }

    const active = await this.gatherActive({
      userId,
      locale,
      tier: forceTier,
      realNow,
      civilDayStart,
      civilDayKey,
      sky,
      currentSignSig,
      skyLatProvided,
      skyLat,
      skyLng,
      user,
      astrologyEnabled,
    })

    const items = active.map((insight, index) => {
      if (isBareVerbTitle(insight.copy.title)) {
        console.error('[insight-title-tripwire] composed', {
          templateId: insight.templateId,
          locale,
        })
      }
      const contextWithIdentity = {
        ...((insight.contextJson as Record<string, unknown> | null) ?? {}),
        templateId: insight.templateId,
        eventKey: insight.eventKey,
        phase: insight.phase,
        schemaVersion: INSIGHT_CONTEXT_SCHEMA_VERSION,
        signSig: currentSignSig,
        resolverTier: forceTier,
        civilDayKey,
      }
      const synthetic: PrismaInsightItem = {
        id: `glimpse:${forceTier}:${insight.templateId}:${index}`,
        userId,
        moodEntryId: null,
        cadence: 'daily',
        source: 'canned',
        locale,
        title: insight.copy.title,
        body: insight.copy.body,
        contextJson: contextWithIdentity as unknown as Prisma.JsonValue,
        readingJson: null,
        weeklyWindowKey: null,
        civilDayKey,
        templateId: insight.templateId,
        createdAt: realNow,
      }
      return encodeInsight(synthetic)
    })

    return { items, active }
  }

  private recompute = async (
    ctx: RecomputeContext,
  ): Promise<ComputeCurrentInsightsResult> => {
    const { userId, civilDayStart, civilDayKey, currentSignSig, locale, tier, astrologyEnabled } = ctx

    const active = await this.gatherActive(ctx)

    await this.insightRepository.deleteMany({
      where: {
        userId,
        cadence: 'daily',
        source: 'canned',
        moodEntryId: null,
        locale,
        OR: [{ createdAt: { gte: civilDayStart } }, { civilDayKey }],
      },
    })

    if (active.length === 0) return { items: [], active }

    try {
      const items = await this.insightRepository.createManyAndReturn({
        data: active.map((insight) => {
          if (isBareVerbTitle(insight.copy.title)) {
            console.error('[insight-title-tripwire] composed', {
              templateId: insight.templateId,
              locale,
            })
          }
          const contextWithIdentity = {
            ...((insight.contextJson as Record<string, unknown> | null) ?? {}),
            templateId: insight.templateId,
            eventKey: insight.eventKey,
            phase: insight.phase,
            schemaVersion: INSIGHT_CONTEXT_SCHEMA_VERSION,
            signSig: currentSignSig,
            resolverTier: tier,
            astrologyEnabled,
            civilDayKey,
          }
          return {
            userId,
            cadence: 'daily',
            source: 'canned',
            locale,
            title: insight.copy.title,
            body: insight.copy.body,
            civilDayKey,
            templateId: insight.templateId,
            contextJson: contextWithIdentity as unknown as Prisma.InputJsonValue,
          }
        }),
      })
      return { items, active }
    } catch (error) {
      if (!isUniqueConstraintError(error)) throw error
      const winners = await this.insightRepository.findActiveSince(
        userId,
        civilDayStart,
        locale,
      )
      return { items: winners, active: [] }
    }
  }

  private gatherActive = async (ctx: RecomputeContext): Promise<ActiveInsight[]> => {
    const {
      userId,
      locale,
      tier,
      realNow,
      civilDayStart,
      civilDayKey,
      sky,
      skyLatProvided,
      skyLat,
      skyLng,
      user,
    } = ctx

    const tomorrow = new Date(realNow.getTime() + 24 * 60 * 60 * 1000)
    const nextDaySky = getCachedNextDaySnapshot(tomorrow)

    const transitAbsLongitudes = skyToAbsLongitudes(sky)
    const nextDayTransits = nextDaySky
      ? skyToAbsLongitudes(nextDaySky)
      : undefined

    const chart: NatalChart | null = isFullNatalChart(user.natalChart)
      ? user.natalChart
      : getNatalChartFromBirthData(user)
    const natalHouseCusps = resolveNatalHouseCusps(chart, user)

    const meanNodeLon = getCachedMeanNode(realNow)
    const lunation = detectLunation(
      sky,
      realNow,
      meanNodeLon,
      getCachedNearestSyzygy,
      getCachedTransitSnapshot,
    )

    const mercuryCycle = getCachedMercuryCycle(realNow)
    const mercuryStation = mercuryCycle?.phase ?? null

    const recentSurfaces = await gatherRecentInsightSurfaces(
      this.insightRepository,
      this.glimpseEventRepository,
      userId,
      realNow,
    )

    const selectorInput: SelectorInput = {
      chart,
      sky,
      transitAbsLongitudes,
      lang: locale,
      tier,
      now: realNow,
      civilDayKey,
      recentSurfaces,
      skyLat: skyLatProvided ? skyLat : null,
      skyLng: skyLatProvided ? skyLng : null,
    }
    if (nextDayTransits !== undefined) {
      selectorInput.nextDayTransits = nextDayTransits
    }
    if (natalHouseCusps !== undefined) {
      selectorInput.natalHouseCusps = natalHouseCusps
    }
    if (lunation !== null) {
      selectorInput.lunation = {
        ...lunation,
        deixis: lunationDeixis(civilDayStart, lunation.dateUTC),
      }
    }
    selectorInput.mercuryStation = mercuryStation
    if (mercuryCycle?.cycleAnchor) {
      selectorInput.mercuryCycleAnchor = mercuryCycle.cycleAnchor
    }

    const candidates = selectActiveInsights(selectorInput)
    return rankInsights(candidates)
  }
}
