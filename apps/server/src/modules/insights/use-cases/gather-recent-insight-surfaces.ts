import type { RecentSurface } from '@tides/insights'
import { GlimpseEventRepository } from '../repositories/glimpse-event.repository'
import { InsightItemRepository } from '../repositories/insight-item.repository'

export const gatherRecentInsightSurfaces = async (
  insightRepository: InsightItemRepository,
  glimpseEventRepository: GlimpseEventRepository,
  userId: string,
  realNow: Date,
): Promise<RecentSurface[]> => {
  const fourteenDaysAgo = new Date(realNow.getTime() - 14 * 24 * 60 * 60 * 1000)
  const [recentRows, glimpseRows] = await Promise.all([
    insightRepository.getMany({
      where: {
        userId,
        createdAt: { gte: fourteenDaysAgo },
        cadence: { notIn: ['pattern', 'pattern-eval'] },
      },
      orderBy: { createdAt: 'desc' },
    }),
    glimpseEventRepository.getMany({
      where: {
        userId,
        shownAt: { gte: fourteenDaysAgo },
      },
    }),
  ])
  const persistedSurfaces: RecentSurface[] = recentRows
    .map((row): RecentSurface | null => {
      const ctx = row.contextJson as { eventKey?: unknown; phase?: unknown } | null
      if (!ctx || typeof ctx !== 'object') return null
      const eventKey = (ctx as { eventKey?: unknown }).eventKey
      if (typeof eventKey !== 'string') return null
      const phaseRaw = (ctx as { phase?: unknown }).phase
      const phase = typeof phaseRaw === 'string' ? phaseRaw : null
      const templateIdRaw = (ctx as { templateId?: unknown }).templateId
      const templateId =
        typeof templateIdRaw === 'string' ? templateIdRaw : eventKey
      return { eventKey, templateId, phase, at: row.createdAt }
    })
    .filter((r): r is RecentSurface => r !== null)
  const glimpseSurfaces: RecentSurface[] = glimpseRows.flatMap((row) => {
    const raw = row.shownItemsJson
    if (!Array.isArray(raw)) return []
    return raw.flatMap((entry): RecentSurface[] => {
      if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) {
        return []
      }
      const tuple = entry as {
        eventKey?: unknown
        templateId?: unknown
        phase?: unknown
      }
      if (
        typeof tuple.eventKey !== 'string' ||
        typeof tuple.templateId !== 'string'
      ) {
        return []
      }
      return [
        {
          eventKey: tuple.eventKey,
          templateId: tuple.templateId,
          phase: typeof tuple.phase === 'string' ? tuple.phase : null,
          at: row.shownAt,
        },
      ]
    })
  })
  return [...persistedSurfaces, ...glimpseSurfaces]
}
