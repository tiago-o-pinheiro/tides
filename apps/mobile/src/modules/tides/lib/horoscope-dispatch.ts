import type { Models } from '@tides/models'
import type { WeeklyHoroscopeDigest } from '@tides/insights'

export type HoroscopeDispatchDeps = {
  existing: Models.InsightItem | null
  weekKey: string
  hasPostedWeek: (weekKey: string) => boolean
  markPostedWeek: (weekKey: string) => void
  unmarkPostedWeek: (weekKey: string) => void
  buildDigest: () => WeeklyHoroscopeDigest | Promise<WeeklyHoroscopeDigest>
  postDigest: (digest: WeeklyHoroscopeDigest) => Promise<Models.InsightItem | null>
}

export const dispatchHoroscopeIfNeeded = async (
  deps: HoroscopeDispatchDeps,
): Promise<Models.InsightItem | null> => {
  if (deps.existing !== null) return null
  if (deps.hasPostedWeek(deps.weekKey)) return null

  deps.markPostedWeek(deps.weekKey)
  try {
    const digest = await deps.buildDigest()
    return await deps.postDigest(digest)
  } catch {
    deps.unmarkPostedWeek(deps.weekKey)
    return null
  }
}
