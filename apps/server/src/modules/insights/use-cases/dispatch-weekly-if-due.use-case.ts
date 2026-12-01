import type { FastifyBaseLogger } from 'fastify'
import type { Prisma } from '@prisma/client'
import type { SupportedLocale } from '@tides/translations'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { UserRepository } from '../../auth/repositories/user.repository'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import { type WeeklyPromptInput } from '../../../services/ai/build-prompt'
import type { ReflectionLens } from '../../../services/ai/reflection-lens'
import { buildCannedFallback } from '../../../services/ai/canned-fallback'
import { logRegisterViolations } from '../../../services/ai/scan-register-violations'
import { isUniqueConstraintError } from '../../../core/errors/prisma-error'
import {
  assembleMindsetTokens,
  type MindsetTokenUserContext,
} from './assemble-mindset-tokens'
import { moodSlotFromDescriptor } from '../../mood-entry/use-cases/_mood-slot-from-descriptor'
import { hasMood } from '../../mood-entry/use-cases/_has-mood'
import { getInsightWithRetry } from './_ai-retry'
import {
  type MoodEntryRow,
  clampIntensity,
  isoDate,
  isWeatherLiveAnchored,
  mindsetTierFor,
  plainWeather,
  readMoonPhase,
  readWeather,
  themeTokensForPrompt,
  timeOfDayForMindset,
} from './_mindset-prompt'
import { completedLocalWeek } from './_local-week'
import { localCivilDayKey } from './insight-date-math'

const WEEKLY_MIN_ENTRIES = 2

const round1 = (value: number): number => Math.round(value * 10) / 10

const previousCivilDay = (isoDay: string): string => {
  const [year, month, day] = isoDay.split('-')
  const shifted = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day) - 1))
  return shifted.toISOString().slice(0, 10)
}

const valenceFor = (moodSlot: number | null, descriptor: string): number | null => {
  if (moodSlot !== null && moodSlot >= 0 && moodSlot <= 4) return moodSlot
  return moodSlotFromDescriptor(descriptor)
}

export type DispatchWeeklyInput = {
  userId: string
  locale: SupportedLocale
  userContext: MindsetTokenUserContext
  isPremium: boolean
  lens: ReflectionLens
  locationLat: number | null
  locationLng: number | null
  clientTimeZone?: string | undefined
  astrologyEnabled?: boolean
  log?: FastifyBaseLogger | undefined
}

type RenderAndStoreContext = {
  userId: string
  locale: SupportedLocale
  userContext: MindsetTokenUserContext
  isPremium: boolean
  lens: ReflectionLens
  weekStart: Date
  weekEnd: Date
  windowKey: string
  localeWindowKey: string
  weekStartIso: string
  weekEndIso: string
  locationLat: number | null
  locationLng: number | null
  clientTimeZone?: string | undefined
  astrologyEnabled: boolean
  log?: FastifyBaseLogger | undefined
}

const inFlightWeeklies = new Map<string, Promise<void>>()

export class DispatchWeeklyIfDueUseCase {
  private readonly moodEntryRepository = new MoodEntryRepository()
  private readonly userRepository = new UserRepository()
  private readonly insightRepository = new InsightItemRepository()

  execute = async (args: DispatchWeeklyInput): Promise<void> => {
    const {
      userId,
      locale,
      userContext,
      isPremium,
      lens,
      locationLat,
      locationLng,
      clientTimeZone,
      astrologyEnabled,
      log,
    } = args

    if (!isPremium) return

    // Read from the row rather than trusting a caller-supplied flag: the weekly
    // prompt carries a full week of reflections verbatim, and a caller that
    // simply forgets to pass the toggle is exactly how this reached production.
    const user = await this.userRepository.getUnique({
      where: { id: userId },
      select: { aiReflectionsEnabled: true },
    })
    if (!(user?.aiReflectionsEnabled ?? true)) return

    const { weekStart, weekEnd, windowKey, weekStartIso, weekEndIso } = completedLocalWeek(
      new Date(),
      locationLat,
      locationLng,
      clientTimeZone,
    )

    const localeWindowKey = `${windowKey}|${locale}`

    const existing = await this.insightRepository.getOne({
      where: {
        userId,
        cadence: 'weekly',
        locale,
        weeklyWindowKey: { in: [localeWindowKey, windowKey] },
      },
    })
    if (existing) return

    const flightKey = `${userId}:${localeWindowKey}`
    const inFlight = inFlightWeeklies.get(flightKey)
    if (inFlight) return inFlight

    const flight = this.renderAndStore({
      userId,
      locale,
      userContext,
      isPremium,
      lens,
      weekStart,
      weekEnd,
      windowKey,
      localeWindowKey,
      weekStartIso,
      weekEndIso,
      locationLat,
      locationLng,
      clientTimeZone,
      astrologyEnabled: astrologyEnabled ?? false,
      log,
    })
    inFlightWeeklies.set(flightKey, flight)
    try {
      await flight
    } finally {
      inFlightWeeklies.delete(flightKey)
    }
  }

  private renderAndStore = async (ctx: RenderAndStoreContext): Promise<void> => {
    const {
      userId,
      locale,
      userContext,
      isPremium,
      lens,
      weekStart,
      weekEnd,
      windowKey,
      localeWindowKey,
      weekStartIso,
      weekEndIso,
      locationLat,
      locationLng,
      clientTimeZone,
      astrologyEnabled,
      log,
    } = ctx

    const rows = (await this.moodEntryRepository.getMany({
      where: {
        userId,
        safetyFlag: false,
        capturedAt: { gte: weekStart, lt: weekEnd },
        // The guard above only knows the toggle's value NOW. A week can span a
        // mid-week switch: entries written while it was off never reached
        // OpenAI, and privacy §6.4 -- published, served live by apps/web --
        // promises the user that "from that point nothing you write is sent to
        // OpenAI". Without this, turning it back on ships exactly the days that
        // were withheld, inside the digest.
        //
        // Same discriminator as memory-backfill's B4-bis, and the same reason it
        // is sound: a daily InsightItem bound to the entry is written only by
        // _dispatch-daily and _dispatch-mindset, both reachable only through
        // DispatchInsightUseCase, which honours the toggle -- so the row exists
        // if and only if the entry was sent. Its canned-fallback row still
        // counts, because the send was attempted before the provider failed.
        // Absence is read as withheld: a thinner week costs prose, a wrong send
        // is a legal problem.
        //
        // `userId` is redundant for correctness but not for the query plan --
        // unscoped, the relation filter compiles to a walk of InsightItem across
        // every user; scoped, it rides (userId, cadence).
        insightItems: { some: { cadence: 'daily', userId } },
      },
      orderBy: { capturedAt: 'desc' },
      include: { weatherSnapshot: true },
    })) as unknown as MoodEntryRow[]

    if (rows.length < WEEKLY_MIN_ENTRIES) return

    const rowsWithMood = rows.filter(hasMood)
    const avgIntensity =
      rowsWithMood.length > 0
        ? round1(rowsWithMood.reduce((sum, r) => sum + r.intensity, 0) / rowsWithMood.length)
        : null
    const valences = rows
      .map((r) => valenceFor(r.moodSlot, r.descriptor))
      .filter((v): v is number => v !== null)
    const avgValence =
      valences.length > 0
        ? round1(valences.reduce((sum, v) => sum + v, 0) / valences.length)
        : null

    const daysWithEntries = new Set(
      rows.map((r) => localCivilDayKey(r.capturedAt, locationLat, locationLng, clientTimeZone)),
    ).size

    const tier = mindsetTierFor(userContext, isPremium)
    const weeklyInput: WeeklyPromptInput = {
      isoStart: weekStartIso,
      isoEnd: previousCivilDay(weekEndIso),
      avgIntensity,
      daysWithEntries,
      entries: rows.map((r) => {
        const weatherAnchored = isWeatherLiveAnchored(r.weatherSnapshot)
        const tokens = assembleMindsetTokens({
          locale,
          timeOfDay: timeOfDayForMindset(r.capturedAt),
          tier,
          mood: { descriptor: r.descriptor, intensity: clampIntensity(r.intensity) },
          weather: weatherAnchored ? plainWeather(r.weatherSnapshot) : null,
          astroSnapshot: r.astroSnapshot,
          moonPhase: r.moonPhase,
          user: userContext,
          astrologyEnabled,
        })
        return {
          isoDate: isoDate(r.capturedAt),
          intensity: r.intensity,
          descriptor: r.descriptor,
          reflection: r.reflection,
          weather: weatherAnchored ? readWeather(r.weatherSnapshot) : null,
          moonPhase: readMoonPhase(r.moonPhase),
          themeTokens: themeTokensForPrompt(tokens),
        }
      }),
    }

    const result = await getInsightWithRetry(
      { cadence: 'weekly', locale, weekly: weeklyInput, lens },
      log,
    )

    const { title, body, source } = result
      ? { title: result.title, body: result.body, source: 'ai' as const }
      : (() => {
          const canned = buildCannedFallback({
            cadence: 'weekly',
            locale,
            seed: windowKey,
            moonPhase: null,
            weather: null,
          })
          return { title: canned.title, body: canned.body, source: 'canned' as const }
        })()

    const contextJson = {
      avgIntensity,
      avgValence,
      weekStart: weekStartIso,
      weekEnd: weekEndIso,
      entryCount: rows.length,
      daysWithEntries,
      astrologyLayer: source === 'ai' && astrologyEnabled,
    }

    log?.info(
      `[ai:dispatch] weekly ${source} window=${windowKey} locale=${locale} entries=${rows.length} days=${daysWithEntries} avgIntensity=${avgIntensity}`,
    )

    try {
      await this.insightRepository.create({
        data: {
          userId,
          moodEntryId: null,
          cadence: 'weekly',
          source,
          locale,
          title,
          body,
          weeklyWindowKey: localeWindowKey,
          contextJson: contextJson as unknown as Prisma.InputJsonValue,
        },
      })
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        log?.info(`[ai:dispatch] weekly already exists for window=${localeWindowKey}; skipping`)
        return
      }
      throw error
    }

    if (source === 'ai') {
      logRegisterViolations({
        surface: 'weekly',
        locale,
        weeklyWindowKey: localeWindowKey,
        title,
        body,
        log,
      })
    }
  }
}
