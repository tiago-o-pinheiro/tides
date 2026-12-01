import type { ActiveInsight, ResolverTier } from '@tides/insights'

const aspectSeparationOf = (insight: ActiveInsight): number => {
  const ctx = insight.contextJson as { separation?: unknown } | null
  if (ctx === null || typeof ctx !== 'object') return Number.POSITIVE_INFINITY
  const raw = (ctx as { separation?: unknown }).separation
  return typeof raw === 'number' && Number.isFinite(raw)
    ? raw
    : Number.POSITIVE_INFINITY
}

export const rankInsights = (candidates: ActiveInsight[]): ActiveInsight[] =>
  [...candidates].sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority
    return aspectSeparationOf(a) - aspectSeparationOf(b)
  })

export const resolveResolverTier = (isPremium: boolean): ResolverTier =>
  isPremium ? 'full' : 'free'

export const activeHasNatalDepth = (active: ActiveInsight[]): boolean =>
  active.some((insight) => {
    const ctx = insight.contextJson as { natalTarget?: unknown } | null
    if (ctx === null || typeof ctx !== 'object') return false
    const target = (ctx as { natalTarget?: unknown }).natalTarget
    return target !== undefined && target !== null && typeof target === 'object'
  })
