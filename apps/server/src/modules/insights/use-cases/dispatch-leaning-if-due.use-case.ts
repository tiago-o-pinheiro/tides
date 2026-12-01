import type { FastifyBaseLogger } from 'fastify'
import type { Prisma } from '@prisma/client'
import type { SupportedLocale } from '@tides/translations'
import {
  detectLeaning,
  getLeaningCopy,
  LEANING_GATES,
  type LeaningVerdict,
  type PatternDirection,
} from '@tides/patterns'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import { isUniqueConstraintError } from '../../../core/errors/prisma-error'
import { assemblePatternInput, countRecentEntries } from './assemble-pattern-input.use-case'

const MS_PER_DAY = 24 * 60 * 60 * 1000
export const LEANING_CYCLE_DAYS = 7

export const leaningCycleKey = (now: Date = new Date()): string =>
  `l${Math.floor(now.getTime() / MS_PER_DAY / LEANING_CYCLE_DAYS)}`

export type LeaningServedVerdict = {
  templateId: string
  direction: PatternDirection
}

export type DispatchLeaningInput = {
  userId: string
  locale: SupportedLocale
  log?: FastifyBaseLogger | undefined
}

const readServedVerdict = (raw: Prisma.JsonValue | null): LeaningServedVerdict | null => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const served = (raw as Record<string, unknown>)['lastServed']
  if (!served || typeof served !== 'object' || Array.isArray(served)) return null
  const obj = served as Record<string, unknown>
  if (typeof obj['templateId'] !== 'string') return null
  if (obj['direction'] !== 'higher' && obj['direction'] !== 'lower') return null
  return { templateId: obj['templateId'], direction: obj['direction'] }
}

const readDoorClosed = (raw: Prisma.JsonValue | null): boolean =>
  raw !== null &&
  typeof raw === 'object' &&
  !Array.isArray(raw) &&
  (raw as Record<string, unknown>)['doorClosed'] === true

/**
 * The register below the engine. It runs on the user's own check-in, once per
 * seven-day cycle, guarded by its own marker row — no cron, no batch, no AI.
 */
export class DispatchLeaningIfDueUseCase {
  private readonly insightRepository = new InsightItemRepository()

  execute = async ({ userId, locale, log }: DispatchLeaningInput): Promise<void> => {
    try {
      const cycleKey = leaningCycleKey()

      const existingMarker = await this.insightRepository.getOne({
        where: { userId, cadence: 'leaning-eval', weeklyWindowKey: cycleKey },
      })
      if (existingMarker) return

      const priorMarker = await this.insightRepository.getOne({
        where: { userId, cadence: 'leaning-eval' },
        orderBy: { createdAt: 'desc' },
      })
      const lastServed = readServedVerdict(priorMarker?.contextJson ?? null)

      const doorClosed =
        readDoorClosed(priorMarker?.contextJson ?? null) || (await this.hasEverMatured(userId))
      if (doorClosed) {
        await this.writeMarker({ userId, locale, cycleKey, lastServed, doorClosed: true, log })
        return
      }

      const entryCount = await countRecentEntries(userId)
      if (entryCount < LEANING_GATES.minEntries) {
        await this.writeMarker({ userId, locale, cycleKey, lastServed, doorClosed: false, log })
        return
      }

      const input = await assemblePatternInput(userId, { windowKey: cycleKey })
      const verdict = detectLeaning(input)
      const servable = this.servableVerdict(verdict, lastServed)

      if (servable) {
        await this.writeLeaning({ userId, locale, cycleKey, verdict: servable, log })
      }

      await this.writeMarker({
        userId,
        locale,
        cycleKey,
        lastServed: servable
          ? { templateId: servable.templateId, direction: servable.direction }
          : lastServed,
        doorClosed: false,
        log,
      })
    } catch (err) {
      log?.error({ err }, '[leaning:dispatch] unexpected error')
    }
  }

  /**
   * The no-flip rule. A leaning that reverses last week's on the same variable
   * says nothing at all — a reader who watches a claim turn over has been shown
   * the register failing, and silence is the honest form of that week.
   * `lastServed` is the last verdict the reader actually saw, carried across
   * silent weeks, so the reversal is never delivered a cycle late either.
   */
  private servableVerdict = (
    verdict: LeaningVerdict | null,
    lastServed: LeaningServedVerdict | null,
  ): LeaningVerdict | null => {
    if (verdict === null) return null
    if (lastServed === null) return verdict
    if (lastServed.templateId !== verdict.templateId) return verdict
    return lastServed.direction === verdict.direction ? verdict : null
  }

  /**
   * The one-way door: once an earned finding has existed for a user, the
   * provisional register closes permanently. It keys off *ever*, not *now* —
   * a reader shown a hedge after an earned claim has watched the app regress,
   * which is the harm the no-flip rule prevents, one level up.
   *
   * **Any tier closes it, not core alone** — do not narrow this back. A premium
   * or astro pattern was served and read too, so a hedge afterwards is the same
   * regression one tier over, and it reads as the app losing its nerve.
   *
   * The predicate is therefore the row's existence, not its tier. A
   * `cadence: 'pattern'` row is only written for a verdict whose copy resolved
   * and whose cooldown had passed, and `detectPatterns` only evaluates a
   * premium or astro template for a user who qualified for it — so every one of
   * these rows is an earned finding that spoke. A row whose tier is unreadable
   * closes the door too: denying a leaning to a reader who never saw a pattern
   * costs them one rotation slot, while the reverse costs them the register.
   */
  private hasEverMatured = async (userId: string): Promise<boolean> => {
    const rows = await this.insightRepository.getMany({
      where: { userId, cadence: 'pattern' },
      select: { id: true },
    })
    return rows.length > 0
  }

  private writeLeaning = async ({
    userId,
    locale,
    cycleKey,
    verdict,
    log,
  }: {
    userId: string
    locale: SupportedLocale
    cycleKey: string
    verdict: LeaningVerdict
    log?: FastifyBaseLogger | undefined
  }): Promise<void> => {
    const selector = { templateId: verdict.templateId, direction: verdict.direction }
    let storeLocale: SupportedLocale = locale
    let copy = getLeaningCopy(selector, locale)
    if (!copy && locale !== 'en') {
      copy = getLeaningCopy(selector, 'en')
      storeLocale = 'en'
    }
    if (!copy) return

    try {
      await this.insightRepository.create({
        data: {
          userId,
          moodEntryId: null,
          cadence: 'leaning',
          source: 'canned',
          locale: storeLocale,
          title: '',
          body: copy.body,
          weeklyWindowKey: cycleKey,
          contextJson: {
            templateId: verdict.templateId,
            variable: verdict.variable,
            direction: verdict.direction,
            requiredTier: 'core',
            medianGap: verdict.medianGap,
            armSize: verdict.armSize,
            entryCount: verdict.entryCount,
            coverage: verdict.coverage,
          } as unknown as Prisma.InputJsonValue,
        },
      })
    } catch (error) {
      if (!isUniqueConstraintError(error)) throw error
      log?.info(`[leaning:dispatch] leaning row already exists for window=${cycleKey}; skipping`)
    }
  }

  private writeMarker = async ({
    userId,
    locale,
    cycleKey,
    lastServed,
    doorClosed,
    log,
  }: {
    userId: string
    locale: SupportedLocale
    cycleKey: string
    lastServed: LeaningServedVerdict | null
    doorClosed: boolean
    log?: FastifyBaseLogger | undefined
  }): Promise<void> => {
    try {
      await this.insightRepository.create({
        data: {
          userId,
          moodEntryId: null,
          cadence: 'leaning-eval',
          source: 'canned',
          locale,
          title: '',
          body: '',
          weeklyWindowKey: cycleKey,
          contextJson: {
            schemaKind: 'leaning-eval',
            evaluatedAt: new Date().toISOString(),
            doorClosed,
            lastServed,
          } as unknown as Prisma.InputJsonValue,
        },
      })
    } catch (error) {
      if (!isUniqueConstraintError(error)) throw error
      log?.info(`[leaning:dispatch] marker already exists for window=${cycleKey}; skipping`)
    }
  }
}
