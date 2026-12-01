import type { FastifyBaseLogger } from 'fastify'
import type { Prisma } from '@prisma/client'
import type { SupportedLocale } from '@tides/translations'
import { resolveCurrentLunarStation } from '@tides/astro'
import { TEST_MANIFEST } from '@tides/patterns'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { hasMood } from '../../mood-entry/use-cases/_has-mood'
import { UserRepository } from '../../auth/repositories/user.repository'
import { isUniqueConstraintError } from '../../../core/errors/prisma-error'
import { PATTERN_COOLDOWN_DAYS } from './dispatch-pattern-if-due.use-case'
import {
  MOON_RECURRENCE_WINDOW_DAYS,
  breaksMoodUnanimity,
  deriveMoonRecurrence,
  moonRecurrenceTemplateId,
  moonRecurrenceWindowKey,
  readMoonRecurrenceContext,
  type MoonRecurrenceContext,
  type MoonRecurrenceEntry,
} from './_moon-recurrence'
import {
  loadMoonClauseState,
  nextMoonClauseState,
  saveMoonClauseState,
} from './_moon-clause-state'

const MS_PER_DAY = 24 * 60 * 60 * 1000
const MARKER_STALE_AFTER_MS = PATTERN_COOLDOWN_DAYS * MS_PER_DAY

export const MOON_RECURRENCE_CADENCE = 'moon-recurrence'

export type ResolveMoonRecurrenceInput = {
  userId: string
  locale: SupportedLocale
  now?: Date
  log?: FastifyBaseLogger | undefined
}

type LivePatterns = {
  any: boolean
  lunar: boolean
}

const LUNAR_TEMPLATE_IDS: ReadonlySet<string> = new Set(
  TEST_MANIFEST.filter((entry) => entry.lunar).map((entry) => entry.templateId),
)

const activeTemplateIdsOf = (raw: Prisma.JsonValue | null): string[] => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return []
  const context = raw as Record<string, unknown>
  if (Array.isArray(context.activeTemplateIds)) {
    return context.activeTemplateIds.filter((id): id is string => typeof id === 'string')
  }
  return typeof context.activeTemplateId === 'string' ? [context.activeTemplateId] : []
}

/**
 * One row per (user, lunation): the station instant's date is an identity, not
 * a pin. Which *local* day the row is allowed to speak on is the reader's to
 * decide from `stationInstant`, so a reader east of the instant is never shown
 * a moon that has not arrived for them yet.
 */
export class ResolveMoonRecurrenceUseCase {
  private readonly insightRepository = new InsightItemRepository()
  private readonly moodEntryRepository = new MoodEntryRepository()
  private readonly userRepository = new UserRepository()

  execute = async ({
    userId,
    locale,
    now,
    log,
  }: ResolveMoonRecurrenceInput): Promise<MoonRecurrenceContext | null> => {
    try {
      const at = now ?? new Date()
      const current = resolveCurrentLunarStation(at)
      if (current === null) return null

      const windowKey = moonRecurrenceWindowKey(current)
      const existing = await this.insightRepository.getOne({
        where: { userId, cadence: MOON_RECURRENCE_CADENCE, weeklyWindowKey: windowKey },
      })
      if (existing) return readMoonRecurrenceContext(existing.contextJson)

      const [entries, patterns, user, clauseState] = await Promise.all([
        this.loadEntries(userId, at),
        this.livePatterns(userId, at),
        this.userRepository.getUnique({
          where: { id: userId },
          select: { resurfacingEnabled: true },
        }),
        loadMoonClauseState(this.insightRepository, userId),
      ])

      const context = deriveMoonRecurrence({
        now: at,
        current,
        entries,
        lunarPatternActive: patterns.lunar,
        anyPatternActive: patterns.any,
        resurfacingEnabled: user?.resurfacingEnabled ?? true,
        moodClauseRetired: clauseState.retired.includes(current.station),
      })

      const nextState = nextMoonClauseState(clauseState, current.station, {
        moodEligible: context.eligible.mood,
        breaksUnanimity: breaksMoodUnanimity(context),
      })
      if (nextState !== clauseState) {
        await saveMoonClauseState(this.insightRepository, userId, locale, nextState)
      }

      try {
        await this.insightRepository.create({
          data: {
            userId,
            moodEntryId: null,
            cadence: MOON_RECURRENCE_CADENCE,
            source: 'canned',
            locale,
            title: '',
            body: '',
            weeklyWindowKey: windowKey,
            templateId: moonRecurrenceTemplateId(current.station),
            contextJson: context as unknown as Prisma.InputJsonValue,
          },
        })
      } catch (error) {
        if (!isUniqueConstraintError(error)) throw error
        log?.info(`[moon-recurrence] row already exists for window=${windowKey}; reusing`)
      }

      return context
    } catch (err) {
      log?.error({ err }, '[moon-recurrence] unexpected error')
      return null
    }
  }

  private loadEntries = async (userId: string, at: Date): Promise<MoonRecurrenceEntry[]> => {
    const since = new Date(at.getTime() - MOON_RECURRENCE_WINDOW_DAYS * MS_PER_DAY)
    const rows = await this.moodEntryRepository.getMany({
      where: { userId, capturedAt: { gte: since, lte: at } },
      orderBy: { capturedAt: 'desc' },
    })
    return rows.map((row) => ({
      id: row.id,
      capturedAt: row.capturedAt,
      intensity: row.intensity,
      hasMood: hasMood(row),
      safetyFlag: row.safetyFlag,
    }))
  }

  private livePatterns = async (userId: string, at: Date): Promise<LivePatterns> => {
    const marker = await this.insightRepository.getOne({
      where: { userId, cadence: 'pattern-eval' },
      orderBy: { createdAt: 'desc' },
    })
    if (!marker) return { any: false, lunar: false }
    if (at.getTime() - marker.createdAt.getTime() > MARKER_STALE_AFTER_MS) {
      return { any: false, lunar: false }
    }
    const templateIds = activeTemplateIdsOf(marker.contextJson)
    return {
      any: templateIds.length > 0,
      lunar: templateIds.some((id) => LUNAR_TEMPLATE_IDS.has(id)),
    }
  }
}
