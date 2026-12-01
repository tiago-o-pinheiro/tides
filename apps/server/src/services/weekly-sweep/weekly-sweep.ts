import type { FastifyBaseLogger } from 'fastify'
import type { Prisma } from '@prisma/client'
import { normalizeLocale, type SupportedLocale } from '@tides/translations'
import { effectiveAstrologyEnabled } from '@tides/astro'
import { UserRepository } from '../../modules/auth/repositories/user.repository'
import { InsightItemRepository } from '../../modules/insights/repositories/insight-item.repository'
import { toMindsetUserContext } from '../../modules/insights/use-cases/assemble-mindset-tokens'
import { completedLocalWeek, currentLocalWeek } from '../../modules/insights/use-cases/_local-week'
import { DispatchHoroscopeUseCase } from '../../modules/insights/use-cases/dispatch-horoscope.use-case'
import { DispatchWeeklyIfDueUseCase } from '../../modules/insights/use-cases/dispatch-weekly-if-due.use-case'
import { readReflectionLens } from '../ai/reflection-lens'
import { claimIntervalTick, holdIntervalLock } from '../interval-lock/interval-lock'
import { tidesPlusConfig } from '../tides-plus/config'

const SWEEP_INTERVAL_MS = 15 * 60 * 1000
const LOCK_TTL_MS = 10 * 60 * 1000
const MAX_DISPATCHES_PER_TICK = 20
const PAGE_SIZE = 200
const DELAY_BETWEEN_CALLS_MS = 250
const LOCK_ID = 'weekly-sweep-lock'

type WeeklyCadence = 'horoscope' | 'weekly'

type SweptUser = {
  id: string
  language: string
  locationLat: number | null
  locationLng: number | null
  natalChart: Prisma.JsonValue | null
  birthDate: Date | null
  birthTime: string | null
  birthPlace: string | null
  birthPlaceLat: number | null
  birthPlaceLng: number | null
  reflectionLens: string
  astrologyEnabled: boolean
  aiReflectionsEnabled: boolean
}

type SurfaceCandidate = {
  user: SweptUser
  locale: SupportedLocale
  cadence: WeeklyCadence
  windowKey: string
  knownKeys: readonly string[]
}

export type WeeklySweepSummary = {
  scanned: number
  dispatched: number
  skipped: number
  failed: number
}

const SWEPT_USER_SELECT = {
  id: true,
  language: true,
  locationLat: true,
  locationLng: true,
  natalChart: true,
  birthDate: true,
  birthTime: true,
  birthPlace: true,
  birthPlaceLat: true,
  birthPlaceLng: true,
  reflectionLens: true,
  astrologyEnabled: true,
  aiReflectionsEnabled: true,
} as const

const userRepository = new UserRepository()
const insightRepository = new InsightItemRepository()

let pageCursor: string | null = null

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

const localeOf = (language: string): SupportedLocale => normalizeLocale(language)

const surfaceKey = (userId: string, cadence: string, windowKey: string): string =>
  `${userId}|${cadence}|${windowKey}`

const claimTick = (log: FastifyBaseLogger): Promise<boolean> =>
  claimIntervalTick(log, LOCK_ID, LOCK_TTL_MS)

const holdLock = (): Promise<void> => holdIntervalLock(LOCK_ID)

const entitlementFilter = (now: Date): Prisma.UserWhereInput =>
  tidesPlusConfig.freeWhileSmall()
    ? {}
    : { OR: [{ isPremium: true }, { trialEndsAt: { gt: now } }, { foundingMember: true }] }

const loadPage = async (cursor: string | null, now: Date): Promise<SweptUser[]> =>
  userRepository.getMany({
    where: {
      ...entitlementFilter(now),
      ...(cursor === null ? {} : { id: { gt: cursor } }),
    },
    select: SWEPT_USER_SELECT,
    orderBy: { id: 'asc' },
    take: PAGE_SIZE,
  })

const candidatesFor = (user: SweptUser, now: Date): SurfaceCandidate[] => {
  const locale = localeOf(user.language)
  const weeklyWindow = completedLocalWeek(now, user.locationLat, user.locationLng).windowKey

  const candidates: SurfaceCandidate[] = [
    {
      user,
      locale,
      cadence: 'weekly',
      windowKey: weeklyWindow,
      // The weekly dispatcher still honours rows written under a bare window key,
      // before keys carried a locale suffix; re-dispatching over one would spend twice.
      knownKeys: [`${weeklyWindow}|${locale}`, weeklyWindow],
    },
  ]

  if (effectiveAstrologyEnabled(user)) {
    const horoscopeWindow = currentLocalWeek(now, user.locationLat, user.locationLng).windowKey
    candidates.unshift({
      user,
      locale,
      cadence: 'horoscope',
      windowKey: horoscopeWindow,
      knownKeys: [`${horoscopeWindow}|${locale}`],
    })
  }

  return candidates
}

const withheldByAiReflectionsToggle = (candidate: SurfaceCandidate): boolean =>
  candidate.cadence === 'weekly' && candidate.user.aiReflectionsEnabled === false

const existingSurfaces = async (candidates: SurfaceCandidate[]): Promise<Set<string>> => {
  if (candidates.length === 0) return new Set()

  const rows = await insightRepository.getMany({
    where: {
      userId: { in: [...new Set(candidates.map((candidate) => candidate.user.id))] },
      cadence: { in: ['horoscope', 'weekly'] },
      weeklyWindowKey: { in: [...new Set(candidates.flatMap((candidate) => candidate.knownKeys))] },
    },
    select: { userId: true, cadence: true, weeklyWindowKey: true },
  })

  return new Set(
    rows.flatMap((row) =>
      row.weeklyWindowKey === null
        ? []
        : [surfaceKey(row.userId, row.cadence, row.weeklyWindowKey)],
    ),
  )
}

const dispatchSurface = async (
  candidate: SurfaceCandidate,
  log: FastifyBaseLogger,
): Promise<void> => {
  const { user, locale, cadence } = candidate

  if (cadence === 'horoscope') {
    await new DispatchHoroscopeUseCase().execute(user.id, undefined, locale, log)
    return
  }

  await new DispatchWeeklyIfDueUseCase().execute({
    userId: user.id,
    locale,
    userContext: toMindsetUserContext(user),
    isPremium: true,
    lens: readReflectionLens(user.reflectionLens),
    locationLat: user.locationLat,
    locationLng: user.locationLng,
    astrologyEnabled: user.astrologyEnabled,
    log,
  })
}

export const runWeeklySweepTick = async (
  log: FastifyBaseLogger,
): Promise<WeeklySweepSummary | null> => {
  if (!(await claimTick(log))) return null

  const now = new Date()
  const summary: WeeklySweepSummary = { scanned: 0, dispatched: 0, skipped: 0, failed: 0 }

  while (summary.dispatched < MAX_DISPATCHES_PER_TICK) {
    const page = await loadPage(pageCursor, now)
    if (page.length === 0) {
      pageCursor = null
      break
    }

    const candidatesByUser = page.map((user) => candidatesFor(user, now))
    const present = await existingSurfaces(candidatesByUser.flat())
    let reachedCap = false

    for (const [index, user] of page.entries()) {
      summary.scanned += 1

      for (const candidate of candidatesByUser[index] ?? []) {
        if (withheldByAiReflectionsToggle(candidate)) {
          summary.skipped += 1
          continue
        }

        if (
          candidate.knownKeys.some((key) => present.has(surfaceKey(user.id, candidate.cadence, key)))
        ) {
          summary.skipped += 1
          continue
        }

        try {
          await dispatchSurface(candidate, log)
          summary.dispatched += 1
        } catch (error) {
          summary.failed += 1
          log.error(
            {
              event: 'weekly.sweep.dispatch_failed',
              userId: user.id,
              cadence: candidate.cadence,
              windowKey: candidate.windowKey,
              err: error,
            },
            'Weekly sweep dispatch failed',
          )
        }
        await holdLock()
        await sleep(DELAY_BETWEEN_CALLS_MS)
      }

      pageCursor = user.id
      if (summary.dispatched >= MAX_DISPATCHES_PER_TICK) {
        reachedCap = true
        break
      }
    }

    if (reachedCap) break
    if (page.length < PAGE_SIZE) {
      pageCursor = null
      break
    }
  }

  log.info({ event: 'weekly.sweep.completed', ...summary }, 'Weekly sweep completed')
  return summary
}

export const startWeeklySweep = (log: FastifyBaseLogger): NodeJS.Timeout => {
  const tick = (): void => {
    void runWeeklySweepTick(log).catch((error) => {
      log.error({ event: 'weekly.sweep.failed', err: error }, 'Weekly sweep failed')
    })
  }

  tick()
  const interval = setInterval(tick, SWEEP_INTERVAL_MS)
  interval.unref()
  return interval
}
