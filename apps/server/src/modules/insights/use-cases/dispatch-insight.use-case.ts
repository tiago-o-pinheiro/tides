import type { FastifyBaseLogger } from 'fastify'
import { normalizeLocale } from '@tides/translations'
import { writtenInFrom } from '../../../services/ai/build-extraction-prompt'
import { effectiveAstrologyEnabled } from '@tides/astro'
import type { MindsetTimeOfDay } from '@tides/insights'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { UserRepository } from '../../auth/repositories/user.repository'
import { effectiveIsPremium, PREMIUM_SELECT } from '../../../services/tides-plus/effective-premium'
import { readReflectionLens } from '../../../services/ai/reflection-lens'
import { assembleMindsetTokens, toMindsetUserContext } from './assemble-mindset-tokens'
import { DispatchPatternIfDueUseCase } from './dispatch-pattern-if-due.use-case'
import { DispatchLeaningIfDueUseCase } from './dispatch-leaning-if-due.use-case'
import { ResolveMoonRecurrenceUseCase } from './resolve-moon-recurrence.use-case'
import { RefreshAwarenessUseCase, refreshLocalDayOf } from '../../awareness/use-cases/refresh-awareness.use-case'
import { DispatchWeeklyIfDueUseCase } from './dispatch-weekly-if-due.use-case'
import { dispatchMindset } from './_dispatch-mindset'
import { dispatchDaily } from './_dispatch-daily'
import { dispatchDailyReading } from './_dispatch-daily-reading'
import { entryLabelsConfig, entryLabelsReaches } from '../../../services/day-page/entry-labels-config'
import { dailyReadingConfig, dailyReadingReaches } from '../../../services/ai/reading/daily-reading-config'
import {
  type MoodEntryRow,
  clampIntensity,
  mindsetTierFor,
  mindsetTimeOfDayFromZone,
  plainWeather,
  timeOfDayForMindset,
} from './_mindset-prompt'

export type DispatchInput = {
  moodEntryId: string
  userId: string
  kind?: 'reflection' | 'mindset'
  timeOfDay?: MindsetTimeOfDay
  clientTimeZone?: string | undefined
  astrologyCapable?: boolean | undefined
  log?: FastifyBaseLogger | undefined
}

export class DispatchInsightUseCase {
  private readonly moodEntryRepository = new MoodEntryRepository()
  private readonly userRepository = new UserRepository()
  private readonly dispatchPatternIfDue = new DispatchPatternIfDueUseCase()
  private readonly dispatchLeaningIfDue = new DispatchLeaningIfDueUseCase()
  private readonly resolveMoonRecurrence = new ResolveMoonRecurrenceUseCase()
  private readonly dispatchWeeklyIfDue = new DispatchWeeklyIfDueUseCase()
  private readonly refreshAwareness = new RefreshAwarenessUseCase()

  execute = async ({
    moodEntryId,
    userId,
    kind,
    timeOfDay,
    clientTimeZone,
    astrologyCapable = true,
    log,
  }: DispatchInput): Promise<void> => {
    try {
      const user = await this.userRepository.getUnique({
        where: { id: userId },
        select: {
          language: true,
          natalChart: true,
          birthDate: true,
          birthTime: true,
          birthPlace: true,
          birthPlaceLat: true,
          birthPlaceLng: true,
          locationLat: true,
          locationLng: true,
          reflectionLens: true,
          astrologyEnabled: true,
          aiReflectionsEnabled: true,
          ...PREMIUM_SELECT,
        },
      })

      // Read from the row, never from an argument: this use case is reachable
      // from POST /insights/regenerate, whose only other gate is a NODE_ENV the
      // repo never sets. Nothing below may load or compose an entry until the
      // toggle has been honoured.
      if (!(user?.aiReflectionsEnabled ?? true)) {
        log?.info('[ai:dispatch] aiReflectionsEnabled is off; withholding dispatch')
        return
      }

      const premium = user ? effectiveIsPremium(user) : false
      const storedAstrologyEnabled = user ? effectiveAstrologyEnabled(user) : false
      const astrologyEnabled = astrologyCapable && storedAstrologyEnabled
      const locale = normalizeLocale(user?.language)
      const lens = readReflectionLens(user?.reflectionLens)
      const writtenIn = writtenInFrom(user?.language)

      const userContext = toMindsetUserContext(user)

      const entry = (await this.moodEntryRepository.getUnique({
        where: { id: moodEntryId },
        include: { weatherSnapshot: true },
      })) as MoodEntryRow | null
      if (!entry) {
        log?.warn(`[ai:dispatch] mood entry ${moodEntryId} not found; skipping`)
        return
      }
      if (entry.safetyFlag === true) {
        log?.info(`[ai:dispatch] mood entry ${moodEntryId} is safety-flagged; withholding dispatch`)
        return
      }
      if (kind === 'mindset' && entry.reflection.trim().length > 0) {
        log?.info(`[ai:dispatch] mood entry ${moodEntryId} has words now; withholding its wordless reading`)
        return
      }

      // A caller that omits `kind` (e.g. RegenerateInsightUseCase) gets it derived
      // from the entry itself, so an empty-reflection entry always redispatches
      // through the mindset path — never daily with a fabricated addendum over
      // "Their reflection: (none)". create-mood-entry.use-case.ts already passes
      // `kind` explicitly on both its branches, so this only changes behavior for
      // callers that previously fell through to the 'reflection' default blindly.
      const effectiveKind: 'reflection' | 'mindset' =
        kind ?? (entry.reflection.trim().length === 0 ? 'mindset' : 'reflection')

      const zoneTimeOfDay = clientTimeZone
        ? mindsetTimeOfDayFromZone(entry.capturedAt, clientTimeZone)
        : null

      const tokens = assembleMindsetTokens({
        locale,
        timeOfDay: timeOfDay ?? zoneTimeOfDay ?? timeOfDayForMindset(entry.capturedAt),
        tier: mindsetTierFor(userContext, premium),
        mood: { descriptor: entry.descriptor, intensity: clampIntensity(entry.intensity) },
        weather: plainWeather(entry.weatherSnapshot),
        astroSnapshot: entry.astroSnapshot,
        moonPhase: entry.moonPhase,
        user: userContext,
        astrologyEnabled,
      })

      const readingOn = await this.dailyReadingReachesUser(userId)
      const labelsOn = effectiveKind === 'reflection' && (await this.entryLabelsReachesUser(userId))

      if (effectiveKind === 'mindset') {
        await dispatchMindset({
          entry,
          userId,
          locale,
          tokens,
          premium,
          lens,
          writtenIn,
          clientTimeZone,
          ...(readingOn ? { reading: true } : {}),
          log,
        })
      } else {
        await (readingOn ? dispatchDailyReading : dispatchDaily)({
          entry,
          userId,
          locale,
          tokens,
          premium,
          lens,
          writtenIn,
          astrologyEnabled,
          clientTimeZone,
          ...(labelsOn ? { entryLabels: true } : {}),
          log,
        })
      }

      await this.dispatchWeeklyIfDue.execute({
        userId,
        locale,
        userContext,
        isPremium: premium,
        lens,
        locationLat: user?.locationLat ?? null,
        locationLng: user?.locationLng ?? null,
        clientTimeZone,
        astrologyEnabled: storedAstrologyEnabled,
        log,
      })

      await this.dispatchPatternIfDue.execute({ userId, locale, log })
      await this.dispatchLeaningIfDue.execute({ userId, locale, log })
      await this.resolveMoonRecurrence.execute({ userId, locale, log })
      await this.refreshAwareness.execute({ userId, localDay: refreshLocalDayOf(entry), log })
    } catch (err) {
      log?.error({ err }, '[ai:dispatch] unexpected error')
    }
  }

  private dailyReadingReachesUser = async (userId: string): Promise<boolean> => {
    const mode = dailyReadingConfig.mode()
    if (mode !== 'admins') return dailyReadingReaches(mode, null)
    const row = await this.userRepository.getUnique({ where: { id: userId }, select: { email: true } })
    return dailyReadingReaches(mode, row?.email ?? null)
  }

  private entryLabelsReachesUser = async (userId: string): Promise<boolean> => {
    const mode = entryLabelsConfig.mode()
    if (mode !== 'admins') return entryLabelsReaches(mode, null)
    const row = await this.userRepository.getUnique({ where: { id: userId }, select: { email: true } })
    return entryLabelsReaches(mode, row?.email ?? null)
  }
}
