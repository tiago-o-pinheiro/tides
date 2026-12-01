import type { FastifyBaseLogger } from 'fastify'
import type { Prisma } from '@prisma/client'
import type { SupportedLocale } from '@tides/translations'
import {
  detectPatterns,
  getPatternCopy,
  MANIFEST_VERSION,
  type PatternCopy,
  type PatternVerdict,
} from '@tides/patterns'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import { isUniqueConstraintError } from '../../../core/errors/prisma-error'
import { assemblePatternInput, countRecentEntries } from './assemble-pattern-input.use-case'
import { applySignInterpolation } from './_pattern-copy'

export const MATURITY_MIN_ENTRIES = 45
const MS_PER_DAY = 24 * 60 * 60 * 1000
export const CYCLE_DAYS = 7
export const PATTERN_COOLDOWN_DAYS = 35
export const PATTERN_CARD_LIMIT = 5
const COOLDOWN_LOOKBACK_DAYS = 50

export const patternCycleKey = (now: Date = new Date()): string =>
  `p${Math.floor(now.getTime() / MS_PER_DAY / CYCLE_DAYS)}`

export type DispatchPatternInput = {
  userId: string
  locale: SupportedLocale
  log?: FastifyBaseLogger | undefined
}

export class DispatchPatternIfDueUseCase {
  private readonly insightRepository = new InsightItemRepository()

  execute = async ({ userId, locale, log }: DispatchPatternInput): Promise<void> => {
    try {
      const cycleKey = patternCycleKey()

      const existingMarker = await this.insightRepository.getOne({
        where: { userId, cadence: 'pattern-eval', weeklyWindowKey: cycleKey },
      })
      if (existingMarker) return

      const entryCount = await countRecentEntries(userId)
      if (entryCount < MATURITY_MIN_ENTRIES) return

      const input = await assemblePatternInput(userId, { windowKey: cycleKey })
      const rankedVerdicts = detectPatterns(input)

      const servable = this.resolveServableVerdicts(rankedVerdicts, locale)
      const inCooldown = servable.length > 0
        ? await this.cooldownEventKeys(userId)
        : new Set<string>()
      for (const [index, { verdict, finalCopy, storeLocale }] of servable.entries()) {
        if (!inCooldown.has(verdict.eventKey)) {
          try {
            await this.insightRepository.create({
              data: {
                userId,
                moodEntryId: null,
                cadence: 'pattern',
                source: 'canned',
                locale: storeLocale,
                title: finalCopy.title,
                body: finalCopy.body,
                weeklyWindowKey: index === 0 ? cycleKey : `${cycleKey}:${index}`,
                contextJson: {
                  ...verdict.contextJson,
                  eventKey: verdict.eventKey,
                  ...(verdict.detail !== undefined ? { detail: verdict.detail } : {}),
                } as unknown as Prisma.InputJsonValue,
              },
            })
          } catch (error) {
            if (!isUniqueConstraintError(error)) throw error
            log?.info(
              `[patterns:dispatch] pattern row already exists for window=${cycleKey}; skipping`,
            )
          }
        }
      }

      // Always write the marker — even when every survivor was copyless and
      // nothing was served — so a check-in later in the same seven-day cycle
      // doesn't re-run assemblePatternInput/detectPatterns for nothing. The
      // marker's weeklyWindowKey is pinned to the fixed seven-day cycle, not a
      // sliding cooldown, so this doesn't "burn" anything beyond what the
      // cycle boundary already does on its own; get-pattern-card's 35-day
      // staleness check also depends on a marker existing to compare against.
      const markerContext = {
        schemaKind: 'pattern-eval' as const,
        manifestVersion: MANIFEST_VERSION,
        activeEventKey: servable[0]?.verdict.eventKey ?? null,
        activeTemplateId: servable[0]?.verdict.templateId ?? null,
        activeEventKeys: servable.map(({ verdict }) => verdict.eventKey),
        activeTemplateIds: servable.map(({ verdict }) => verdict.templateId),
        evaluatedAt: new Date().toISOString(),
        entryCount,
        tier: input.tier,
      }

      try {
        await this.insightRepository.create({
          data: {
            userId,
            moodEntryId: null,
            cadence: 'pattern-eval',
            source: 'canned',
            locale,
            title: '',
            body: '',
            weeklyWindowKey: cycleKey,
            contextJson: markerContext as unknown as Prisma.InputJsonValue,
          },
        })
      } catch (error) {
        if (!isUniqueConstraintError(error)) throw error
        log?.info(`[patterns:dispatch] marker already exists for window=${cycleKey}; skipping`)
      }
    } catch (err) {
      log?.error({ err }, '[patterns:dispatch] unexpected error')
    }
  }

  private resolveServableVerdicts = (
    verdicts: PatternVerdict[],
    locale: SupportedLocale,
  ): { verdict: PatternVerdict; finalCopy: PatternCopy; storeLocale: SupportedLocale }[] => {
    const servable: { verdict: PatternVerdict; finalCopy: PatternCopy; storeLocale: SupportedLocale }[] = []
    const seen = new Set<string>()
    for (const verdict of verdicts) {
      if (servable.length === PATTERN_CARD_LIMIT) break
      if (seen.has(verdict.eventKey)) continue
      let storeLocale: SupportedLocale = locale
      let rawCopy = getPatternCopy(verdict, locale)
      if (!rawCopy && locale !== 'en') {
        rawCopy = getPatternCopy(verdict, 'en')
        storeLocale = 'en'
      }
      const finalCopy = rawCopy ? applySignInterpolation(rawCopy, verdict, storeLocale) : null
      if (!finalCopy) continue
      seen.add(verdict.eventKey)
      servable.push({ verdict, finalCopy, storeLocale })
    }
    return servable
  }

  private cooldownEventKeys = async (userId: string): Promise<Set<string>> => {
    const lookbackStart = new Date(Date.now() - COOLDOWN_LOOKBACK_DAYS * MS_PER_DAY)
    const cooldownStart = new Date(Date.now() - PATTERN_COOLDOWN_DAYS * MS_PER_DAY)
    const rows = await this.insightRepository.getMany({
      where: { userId, cadence: 'pattern', createdAt: { gte: lookbackStart } },
    })
    const eventKeys = new Set<string>()
    for (const row of rows) {
      if (row.createdAt < cooldownStart) continue
      const ctx = row.contextJson as { eventKey?: unknown } | null
      if (ctx !== null && typeof ctx === 'object' && typeof ctx.eventKey === 'string') {
        eventKeys.add(ctx.eventKey)
      }
    }
    return eventKeys
  }
}
