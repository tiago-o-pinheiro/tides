import type { FastifyBaseLogger } from 'fastify'
import type { Prisma, InsightItem as PrismaInsightItem } from '@prisma/client'
import { normalizeLocale, type SupportedLocale } from '@tides/translations'
import { buildWeeklyDigest, type WeeklyHoroscopeDigest } from '@tides/insights'
import {
  effectiveAstrologyEnabled,
  getNatalChartFromBirthData,
  isFullNatalChart,
  type NatalChart,
} from '@tides/astro'
import { UserRepository } from '../../auth/repositories/user.repository'
import { effectiveIsPremium } from '../../../services/tides-plus/effective-premium'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import { getHoroscope, type HoroscopeRender } from '../../../services/ai/get-horoscope'
import { RateLimitedError } from '../../../services/ai/errors'
import { buildCannedHoroscopeFallback } from '../../../services/ai/canned-horoscope-fallback'
import { isUniqueConstraintError } from '../../../core/errors/prisma-error'
import { InsightItem } from '../schemas/insight.schema'
import { encodeInsight } from './_encode-insight'
import { currentLocalWeek } from './_local-week'
import { validateHoroscopeDigest } from './validate-horoscope-digest'

type HoroscopeUser = {
  language: string
  isPremium: boolean
  trialEndsAt: Date | null
  foundingMember: boolean
  natalChart: Prisma.JsonValue | null
  birthDate: Date | null
  birthTime: string | null
  birthPlace: string | null
  birthPlaceLat: number | null
  birthPlaceLng: number | null
  locationLat: number | null
  locationLng: number | null
  astrologyEnabled: boolean
}

const natalChartOf = (raw: Prisma.JsonValue | null): NatalChart | null =>
  isFullNatalChart(raw) ? raw : null

type RenderAndStoreContext = {
  userId: string
  user: HoroscopeUser
  postedDigest: unknown
  locale: SupportedLocale
  weekStart: Date
  weekEnd: Date
  windowKey: string
  localeWindowKey: string
  existing: PrismaInsightItem | null
  log?: FastifyBaseLogger | undefined
}

const inFlightHoroscopes = new Map<string, Promise<InsightItem | null>>()

const isAuthoritativeFullDigest = (raw: unknown): boolean =>
  validateHoroscopeDigest(raw, 'full').ok &&
  typeof raw === 'object' &&
  raw !== null &&
  !Array.isArray(raw) &&
  (raw as Record<string, unknown>)['tier'] === 'full'

export class DispatchHoroscopeUseCase {
  private readonly userRepository = new UserRepository()
  private readonly insightRepository = new InsightItemRepository()

  execute = async (
    userId: string,
    postedDigest: unknown,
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
        birthDate: true,
        birthTime: true,
        birthPlace: true,
        birthPlaceLat: true,
        birthPlaceLng: true,
        locationLat: true,
        locationLng: true,
        astrologyEnabled: true,
      },
    })) as HoroscopeUser | null
    if (!user) return null

    if (!effectiveIsPremium(user)) return null
    if (!effectiveAstrologyEnabled(user)) return null

    const locale = normalizeLocale(requestedLocale ?? user.language)

    const { weekStart, weekEnd, windowKey } = currentLocalWeek(
      new Date(),
      user.locationLat,
      user.locationLng,
    )
    const localeWindowKey = `${windowKey}|${locale}`

    const existing = await this.insightRepository.getOne({
      where: { userId, cadence: 'horoscope', weeklyWindowKey: localeWindowKey },
    })
    if (
      existing &&
      existing.source !== 'canned' &&
      isAuthoritativeFullDigest(existing.contextJson)
    ) {
      return encodeInsight(existing)
    }

    const flightKey = `${userId}:${localeWindowKey}`
    const inFlight = inFlightHoroscopes.get(flightKey)
    if (inFlight) return inFlight

    const flight = this.renderAndStore({
      userId,
      user,
      postedDigest,
      locale,
      weekStart,
      weekEnd,
      windowKey,
      localeWindowKey,
      existing,
      log,
    })
    inFlightHoroscopes.set(flightKey, flight)
    try {
      return await flight
    } finally {
      inFlightHoroscopes.delete(flightKey)
    }
  }

  private renderAndStore = async (ctx: RenderAndStoreContext): Promise<InsightItem | null> => {
    const { userId, user, postedDigest, locale, weekStart, weekEnd, windowKey, localeWindowKey, existing, log } =
      ctx

    const natalChart = natalChartOf(user.natalChart) ?? getNatalChartFromBirthData(user)
    if (natalChart === null) return null
    const buildServerSideDigest = (): WeeklyHoroscopeDigest =>
      buildWeeklyDigest({ natalChart, weekStart, weekEnd })

    const digest: WeeklyHoroscopeDigest = ((): WeeklyHoroscopeDigest => {
      if (postedDigest === undefined) {
        log?.info(
          { event: 'ai.horoscope.digest_built_server_side' },
          `[ai:horoscope] no posted digest; building server-side window=${windowKey} tier=full`,
        )
        return buildServerSideDigest()
      }
      const validation = validateHoroscopeDigest(postedDigest, 'full')
      if (
        validation.ok &&
        typeof postedDigest === 'object' &&
        postedDigest !== null &&
        !Array.isArray(postedDigest) &&
        (postedDigest as Record<string, unknown>)['tier'] === 'full'
      ) {
        return postedDigest as WeeklyHoroscopeDigest
      }
      const rejection = validation.ok
        ? 'posted digest uses a retired natal-data tier'
        : validation.violations.join('; ')
      log?.warn(
        { event: 'ai.horoscope.posted_digest_invalid' },
        `[ai:horoscope] posted digest invalid (${rejection}); recomputing server-side`,
      )
      return buildServerSideDigest()
    })()

    let render: HoroscopeRender | null
    try {
      render = await getHoroscope({ digest, locale }, log)
    } catch (err) {
      if (err instanceof RateLimitedError) {
        render = null
      } else {
        throw err
      }
    }

    const resolved: HoroscopeRender = render ?? {
      ...buildCannedHoroscopeFallback({ locale, digest }),
      source: 'canned',
    }
    const { title, body, source } = resolved

    log?.info(
      `[ai:horoscope] ${source} window=${windowKey} tier=${digest.tier} transits=${digest.transits.length} locale=${locale}`,
    )

    if (existing) {
      if (source === 'canned' && isAuthoritativeFullDigest(existing.contextJson)) {
        return encodeInsight(existing)
      }
      const updated = await this.insightRepository.update({
        where: { id: existing.id },
        data: {
          source,
          title,
          body,
          contextJson: digest as unknown as Prisma.InputJsonValue,
        },
      })
      return encodeInsight(updated)
    }

    try {
      const row = await this.insightRepository.create({
        data: {
          userId,
          moodEntryId: null,
          cadence: 'horoscope',
          source,
          locale,
          title,
          body,
          weeklyWindowKey: localeWindowKey,
          contextJson: digest as unknown as Prisma.InputJsonValue,
        },
      })
      return encodeInsight(row)
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        const winner = await this.insightRepository.getOne({
          where: { userId, cadence: 'horoscope', weeklyWindowKey: localeWindowKey },
        })
        return winner ? encodeInsight(winner) : null
      }
      throw error
    }
  }
}
