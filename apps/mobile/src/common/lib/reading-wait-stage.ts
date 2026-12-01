import { duration } from '@tides/styleguide'

export type ReadingWaitStage = 0 | 1 | 2 | 3

const STAGE_STARTS_MS = [0, duration.waitSlow, duration.waitLong, duration.waitRest] as const

export const readingWaitStageOf = (elapsedMs: number): ReadingWaitStage => {
  if (elapsedMs >= duration.waitRest) return 3
  if (elapsedMs >= duration.waitLong) return 2
  if (elapsedMs >= duration.waitSlow) return 1
  return 0
}

export const readingWaitNextStageInMs = (elapsedMs: number): number | null => {
  const next = STAGE_STARTS_MS.find((start) => start > elapsedMs)
  return next === undefined ? null : next - elapsedMs
}
