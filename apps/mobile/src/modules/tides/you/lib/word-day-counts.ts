import { type Models } from '@tides/models'

export const WORDS_WINDOW_DAYS = 30
export const WORDS_MIN_DAYS = 3

export type WordDayCount = { slot: number; days: number; latest: number }

const dayKey = (instant: Date): number =>
  new Date(instant.getFullYear(), instant.getMonth(), instant.getDate()).getTime()

export const wordDayCounts = (
  entries: readonly Models.AffectFieldEntry[],
  now: Date,
  windowDays: number,
): readonly WordDayCount[] => {
  const windowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (windowDays - 1)).getTime()
  const windowEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime()
  const daysBySlot = new Map<number, { dayKeys: Set<number>; latest: number }>()
  for (const { moodSlot, capturedAt } of entries) {
    const captured = new Date(capturedAt)
    const instant = captured.getTime()
    if (moodSlot === null || Number.isNaN(instant) || instant < windowStart || instant >= windowEnd) continue
    const seen = daysBySlot.get(moodSlot) ?? { dayKeys: new Set<number>(), latest: instant }
    seen.dayKeys.add(dayKey(captured))
    seen.latest = Math.max(seen.latest, instant)
    daysBySlot.set(moodSlot, seen)
  }
  return [...daysBySlot]
    .map(([slot, { dayKeys, latest }]) => ({ slot, days: dayKeys.size, latest }))
    .sort((a, b) => b.days - a.days || b.latest - a.latest)
}

export const countDistinctWordDays = (
  entries: readonly Models.AffectFieldEntry[],
  now: Date,
  windowDays: number,
): number => {
  const windowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (windowDays - 1)).getTime()
  const windowEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime()
  const dayKeys = new Set<number>()
  for (const { moodSlot, capturedAt } of entries) {
    const captured = new Date(capturedAt)
    const instant = captured.getTime()
    if (moodSlot === null || Number.isNaN(instant) || instant < windowStart || instant >= windowEnd) continue
    dayKeys.add(dayKey(captured))
  }
  return dayKeys.size
}
