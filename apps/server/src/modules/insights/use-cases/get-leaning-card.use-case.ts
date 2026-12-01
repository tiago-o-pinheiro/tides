import type { Prisma, InsightItem as PrismaInsightItem } from '@prisma/client'
import { normalizeLocale } from '@tides/translations'
import { getLeaningCopy, type PatternDirection } from '@tides/patterns'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import type { InsightItem } from '../schemas/insight.schema'
import { encodeInsight } from './_encode-insight'
import { leaningCycleKey } from './dispatch-leaning-if-due.use-case'

const selectorOf = (
  raw: Prisma.JsonValue | null,
): { templateId: string; direction: PatternDirection } | null => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const obj = raw as Record<string, unknown>
  if (typeof obj['templateId'] !== 'string') return null
  if (obj['direction'] !== 'higher' && obj['direction'] !== 'lower') return null
  return { templateId: obj['templateId'], direction: obj['direction'] }
}

/**
 * Only the current cycle's row is served. A leaning is a claim about the week
 * it was computed for, and the no-flip rule works by writing nothing at all on
 * a week that reverses — so a stale row served past its cycle would speak the
 * exact sentence the rule suppressed.
 */
export class GetLeaningCardUseCase {
  private readonly insightRepository = new InsightItemRepository()

  execute = async (userId: string, requestedLocale?: string): Promise<InsightItem | null> => {
    const row = await this.insightRepository.getOne({
      where: { userId, cadence: 'leaning', weeklyWindowKey: leaningCycleKey() },
    })
    if (!row) return null

    const locale = normalizeLocale(requestedLocale ?? row.locale)

    const selector = selectorOf(row.contextJson)
    const copy = selector ? getLeaningCopy(selector, locale) : undefined
    if (!copy) return row.locale === locale ? encodeInsight(row) : null

    const synthetic: PrismaInsightItem = { ...row, locale, body: copy.body }
    return encodeInsight(synthetic)
  }
}
