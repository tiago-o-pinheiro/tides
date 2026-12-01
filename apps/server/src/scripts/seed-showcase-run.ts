import { Prisma } from '@prisma/client'
import type { FastifyBaseLogger } from 'fastify'
import { getSky, getTransitSnapshot } from '@tides/astro'
import '../core/typebox/register-formats'
import { prisma } from '../services/db/prisma'
import { DispatchInsightUseCase } from '../modules/insights/use-cases/dispatch-insight.use-case'
import { DispatchLeaningIfDueUseCase } from '../modules/insights/use-cases/dispatch-leaning-if-due.use-case'
import { DispatchPatternIfDueUseCase } from '../modules/insights/use-cases/dispatch-pattern-if-due.use-case'
import { DispatchWeeklyIfDueUseCase } from '../modules/insights/use-cases/dispatch-weekly-if-due.use-case'
import { ResolveMoonRecurrenceUseCase } from '../modules/insights/use-cases/resolve-moon-recurrence.use-case'
import { toMindsetUserContext } from '../modules/insights/use-cases/assemble-mindset-tokens'
import { RegenerateNatalChartUseCase } from '../modules/user/use-cases/regenerate-natal-chart.use-case'
import { effectiveIsPremium, PREMIUM_SELECT } from '../services/tides-plus/effective-premium'
import { readReflectionLens } from '../services/ai/reflection-lens'
import { ensureMigrationsApplied, refuseUnlessLocal } from './pattern-seed-helpers'
import { moodWordForSlot } from './seed-mood-slot'
import { SHOWCASE_CORPORA, showcaseLocaleOf } from './seed-showcase-corpus'
import { reportShowcase } from './seed-showcase-report'
import {
  assignShowcaseReflections,
  buildShowcaseDay,
  DENSE_ENTRY_PROBABILITY,
  DENSE_WINDOW_DAYS,
  localDayKeyOf,
  moonAngleFromPhase,
  selectShowcaseDays,
  SPARSE_ENTRY_PROBABILITY,
  toLocalDay,
  type ShowcaseDay,
  type ShowcaseLocale,
  type ShowcaseStory,
} from './seed-showcase-logic'

export const LABEL = 'seed-showcase'

const RESET_CADENCES = [
  'daily',
  'weekly',
  'pattern',
  'pattern-eval',
  'leaning',
  'leaning-eval',
  'moon-recurrence',
] as const

const FALLBACK_BIRTH = {
  birthDate: new Date(Date.UTC(1990, 5, 21)),
  birthTime: '09:15',
  birthPlace: 'Barcelona, Spain',
  birthPlaceLat: 41.3874,
  birthPlaceLng: 2.1686,
} as const

const FALLBACK_LOCATION = {
  locationLabel: 'Barcelona, Spain',
  locationLat: 41.3874,
  locationLng: 2.1686,
} as const

const say = (message: string): void => console.log(`[${LABEL}] ${message}`)

// The dispatch chain calls `.warn` as well as `.info`/`.error`, and a logger
// missing one throws inside DispatchInsightUseCase's catch-all — which silently
// skips the weekly, pattern, leaning and moon-recurrence legs that run after the
// daily insight is stored.
const seedLog = {
  info: (...args: unknown[]) => console.log('  [dispatch:info]', ...args),
  warn: (...args: unknown[]) => console.warn('  [dispatch:warn]', ...args),
  error: (...args: unknown[]) => console.error('  [dispatch:error]', ...args),
  debug: () => {},
  trace: () => {},
  fatal: (...args: unknown[]) => console.error('  [dispatch:fatal]', ...args),
  child: () => seedLog,
  level: 'info',
  silent: () => {},
} as unknown as FastifyBaseLogger

export const numberFromEnv = (key: string, fallback: number): number => {
  const raw = process.env[key]
  if (raw === undefined || raw.length === 0) return fallback
  const parsed = Number(raw)
  if (!Number.isInteger(parsed) || parsed <= 0) {
    console.error(`[${LABEL}] ${key} must be a positive integer, got "${raw}"`)
    process.exit(1)
  }
  return parsed
}

const loadUser = async (email: string) => {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      language: true,
      birthDate: true,
      birthTime: true,
      birthPlace: true,
      birthPlaceLat: true,
      birthPlaceLng: true,
      locationLat: true,
      locationLng: true,
      astrologyEnabled: true,
      aiReflectionsEnabled: true,
      reflectionLens: true,
      ...PREMIUM_SELECT,
    },
  })
  if (!user) {
    console.error(
      `[${LABEL}] no user with email ${email} in the local DB — sign in on-device against the local server first`,
    )
    process.exit(1)
  }
  if (!user.aiReflectionsEnabled) {
    console.error(
      `[${LABEL}] ${email} has AI reflections switched off — every dispatch would be withheld and ` +
        'Today would render the loading placeholder. Turn it back on in Settings -> Data first.',
    )
    process.exit(1)
  }
  return user
}

export type LoadedUser = Awaited<ReturnType<typeof loadUser>>

const hasFiniteCoords = (lat: number | null, lng: number | null): boolean =>
  lat !== null && lng !== null && Number.isFinite(lat) && Number.isFinite(lng) &&
  Math.abs(lat) <= 90 && Math.abs(lng) <= 180

const birthBundleComplete = (user: LoadedUser): boolean =>
  user.birthDate !== null &&
  /^\d{2}:\d{2}$/.test(user.birthTime ?? '') &&
  (user.birthPlace ?? '').trim().length > 0 &&
  hasFiniteCoords(user.birthPlaceLat, user.birthPlaceLng)

const ensureBirthAndLocation = async (user: LoadedUser): Promise<{ filledBirth: boolean }> => {
  const filledBirth = !birthBundleComplete(user)
  const data: Prisma.UserUpdateInput = {}
  if (filledBirth) Object.assign(data, FALLBACK_BIRTH)
  if (!hasFiniteCoords(user.locationLat, user.locationLng)) Object.assign(data, FALLBACK_LOCATION)
  if (Object.keys(data).length > 0) await prisma.user.update({ where: { id: user.id }, data })

  const birth = filledBirth ? FALLBACK_BIRTH : user
  const chart = await new RegenerateNatalChartUseCase().execute({
    userId: user.id,
    birthDate: birth.birthDate ?? null,
    birthTime: birth.birthTime ?? null,
    birthPlace: birth.birthPlace ?? null,
    birthPlaceLat: birth.birthPlaceLat ?? null,
    birthPlaceLng: birth.birthPlaceLng ?? null,
  })

  say(filledBirth ? 'birth bundle was incomplete — filled a sensible one' : 'birth bundle already complete')
  say(`natal chart: ${chart === null ? 'NOT COMPUTED' : `tier=${chart.tier}`}`)
  return { filledBirth }
}

const reset = async (userId: string, dropNatalAndHoroscope: boolean): Promise<void> => {
  const entries = await prisma.moodEntry.deleteMany({ where: { userId } })
  say(`deleted ${entries.count} mood entr(y|ies) — weather snapshots and entry-bound insights cascade`)
  for (const cadence of RESET_CADENCES) {
    const deleted = await prisma.insightItem.deleteMany({ where: { userId, cadence } })
    say(`deleted ${deleted.count} "${cadence}" insight row(s)`)
  }
  if (!dropNatalAndHoroscope) {
    say('kept natal-story and horoscope rows — they derive from birth data, not from entries')
    return
  }
  const stale = await prisma.insightItem.deleteMany({
    where: { userId, cadence: { in: ['natal-story', 'horoscope'] } },
  })
  say(`deleted ${stale.count} natal-story/horoscope row(s) — this run changed the birth data under them`)
}

const writeHistory = async (
  user: LoadedUser,
  days: number,
  now: Date,
  story: ShowcaseStory | undefined,
  locale: ShowcaseLocale,
): Promise<ShowcaseDay[]> => {
  const corpus = SHOWCASE_CORPORA[locale]
  const selections = selectShowcaseDays({ userId: user.id, now, days })
  const built = selections.map((selection) => {
    const sky = getSky(selection.localDayKey === localDayKeyOf(toLocalDay(now))
      ? now
      : new Date(`${selection.localDayKey}T20:00:00.000Z`))
    return buildShowcaseDay({
      userId: user.id,
      selection,
      moonAngleRadians: moonAngleFromPhase(sky.moonPhase),
      ...(story === undefined ? {} : { story }),
    })
  })
  const reflections = assignShowcaseReflections({
    userId: user.id,
    days: built,
    pools: corpus.reflections,
    anniversaryLines: corpus.anniversary,
    todayLine: corpus.today,
    locale,
  })

  const hasBirthCoords = hasFiniteCoords(user.birthPlaceLat, user.birthPlaceLng)
  for (const day of built) {
    const capturedAt = day.anchor === 'today' && day.capturedAt.getTime() > now.getTime()
      ? new Date(now.getTime() - 60_000)
      : day.capturedAt
    const sky = getSky(capturedAt)
    await prisma.moodEntry.create({
      data: {
        userId: user.id,
        intensity: day.intensity,
        moodSlot: day.moodSlot,
        descriptor: moodWordForSlot(locale, day.moodSlot),
        reflection: reflections.get(day.localDayKey) ?? corpus.today,
        capturedAt,
        createdAt: capturedAt,
        localDayKey: day.localDayKey,
        moonPhase: { ...sky.moonPhase },
        moonSign: sky.moon.sign ?? null,
        astroSnapshot: hasBirthCoords
          ? (getTransitSnapshot(capturedAt) as unknown as Prisma.InputJsonValue)
          : Prisma.DbNull,
        weatherSnapshot: {
          create: {
            ...day.weather,
            sunriseAt: null,
            sunsetAt: null,
            isReplayFetched: false,
            isLiveAnchored: true,
            createdAt: capturedAt,
          },
        },
      },
    })
  }
  return built
}

const dispatchRecentInsights = async (userId: string, count: number): Promise<void> => {
  const recent = await prisma.moodEntry.findMany({
    where: { userId },
    orderBy: { capturedAt: 'desc' },
    take: count,
    select: { id: true, localDayKey: true },
  })
  const dispatch = new DispatchInsightUseCase()
  for (const entry of [...recent].reverse()) {
    await dispatch.execute({ moodEntryId: entry.id, userId, log: seedLog })
  }
  say(`dispatched ${recent.length} post-entry insight(s), oldest first`)
}

const dispatchRemainingCadences = async (user: LoadedUser, locale: ShowcaseLocale): Promise<void> => {
  const fresh = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: {
      language: true, natalChart: true, birthDate: true, birthTime: true, birthPlace: true,
      birthPlaceLat: true, birthPlaceLng: true, locationLat: true, locationLng: true,
      astrologyEnabled: true, reflectionLens: true, ...PREMIUM_SELECT,
    },
  })
  const premium = effectiveIsPremium(fresh)
  await new DispatchPatternIfDueUseCase().execute({ userId: user.id, locale, log: seedLog })
  await new DispatchWeeklyIfDueUseCase().execute({
    userId: user.id,
    locale,
    userContext: toMindsetUserContext(fresh),
    isPremium: premium,
    lens: readReflectionLens(fresh.reflectionLens),
    locationLat: fresh.locationLat,
    locationLng: fresh.locationLng,
    astrologyEnabled: fresh.astrologyEnabled,
    log: seedLog,
  })
  await new DispatchLeaningIfDueUseCase().execute({ userId: user.id, locale, log: seedLog })
  await new ResolveMoonRecurrenceUseCase().execute({ userId: user.id, locale, log: seedLog })
  say(`cadence dispatch complete (effective premium: ${premium})`)
}

export type ShowcaseRunInput = {
  readonly email: string
  readonly days: number
  readonly insightDays: number
  readonly story?: ShowcaseStory
}

export type ShowcaseRunResult = {
  readonly user: LoadedUser
  readonly built: ShowcaseDay[]
  readonly failures: string[]
  readonly now: Date
}

export const runShowcase = async (input: ShowcaseRunInput): Promise<ShowcaseRunResult> => {
  const { email, days, insightDays, story } = input
  refuseUnlessLocal(LABEL)
  ensureMigrationsApplied(LABEL)

  const now = new Date()

  const user = await loadUser(email)
  const locale = showcaseLocaleOf(user.language)
  say(`target user ${user.id} (${user.email}) locale=${locale} days=${days} insightDays=${insightDays}`)
  say(`bands: dense ${DENSE_WINDOW_DAYS}d @ p=${DENSE_ENTRY_PROBABILITY}, sparse tail @ p=${SPARSE_ENTRY_PROBABILITY}`)

  const { filledBirth } = await ensureBirthAndLocation(user)
  await reset(user.id, filledBirth)

  const built = await writeHistory(await loadUser(email), days, now, story, locale)
  say(`wrote ${built.length} mood entries with live-anchored weather, real moon phase and transits`)

  await dispatchRecentInsights(user.id, insightDays)
  await dispatchRemainingCadences(user, locale)

  const failures = await reportShowcase(user.id, built, now, locale)
  return { user, built, failures, now }
}
