import type { NotifyPrefs } from './notify-prefs.types'


const QUIET_HOURS_START = 22
const QUIET_HOURS_END = 8
const MAX_PER_WEEK = 2
const MS_PER_DAY = 24 * 60 * 60 * 1000

export type CadenceTrigger = 'moonPhase' | 'newInsight' | 'moonSign' | 'dailyReminder'

const WEEKLY_CAP_EXEMPT: ReadonlySet<CadenceTrigger> = new Set([
  'moonSign',
  'dailyReminder',
])

export const startOfWeekBoundary = (now: Date): Date => {
  const dayOfWeek = now.getUTCDay()
  const offset = (dayOfWeek + 6) % 7
  const monday = new Date(now)
  monday.setUTCHours(0, 0, 0, 0)
  monday.setUTCDate(monday.getUTCDate() - offset)
  return monday
}

const isOvernight = (now: Date): boolean => {
  const h = now.getHours()
  return h >= QUIET_HOURS_START || h < QUIET_HOURS_END
}

export const fellOnSameLocalDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate()

type CanFireResult =
  | { allowed: true }
  | {
      allowed: false
      reason: 'master-off' | 'trigger-off' | 'overnight' | 'daily-cap' | 'weekly-cap'
    }

const parseArmedTimes = (prefs: NotifyPrefs): Date[] =>
  (prefs.armedMoonPhaseAt ?? [])
    .map((iso) => new Date(iso))
    .filter((at) => !Number.isNaN(at.getTime()))

export const unrecordedPastPhaseTimes = (prefs: NotifyPrefs, now: Date): Date[] => {
  const weekStart = startOfWeekBoundary(now).getTime()
  return parseArmedTimes(prefs).filter(
    (at) => at.getTime() >= weekStart && at.getTime() <= now.getTime(),
  )
}

export const armedTimesAfterScheduling = (
  prefs: NotifyPrefs,
  now: Date,
  scheduled: ReadonlyArray<Date>,
): string[] => [
  ...unrecordedPastPhaseTimes(prefs, now).map((at) => at.toISOString()),
  ...scheduled.map((at) => at.toISOString()),
]

export const withoutFutureArmedPhaseTimes = (prefs: NotifyPrefs, now: Date): NotifyPrefs => ({
  ...prefs,
  armedMoonPhaseAt: unrecordedPastPhaseTimes(prefs, now).map((at) => at.toISOString()),
})

const firedThisWeekAt = (prefs: NotifyPrefs, weekStart: Date): number => {
  const weekResetAt = prefs.weekResetAt ? new Date(prefs.weekResetAt) : null
  const sameWeek =
    weekResetAt !== null &&
    !Number.isNaN(weekResetAt.getTime()) &&
    weekResetAt.getTime() === weekStart.getTime()
  return sameWeek ? prefs.firedThisWeek : 0
}

export const canFireNow = (
  prefs: NotifyPrefs,
  trigger: CadenceTrigger,
  now: Date,
  pendingCappedAt: ReadonlyArray<Date> = [],
): CanFireResult => {
  if (!prefs.master) return { allowed: false, reason: 'master-off' }
  if (trigger === 'moonPhase' && !prefs.moonPhase) {
    return { allowed: false, reason: 'trigger-off' }
  }
  if (trigger === 'newInsight' && !prefs.newInsight) {
    return { allowed: false, reason: 'trigger-off' }
  }
  if (trigger === 'moonSign' && !prefs.moonSign) {
    return { allowed: false, reason: 'trigger-off' }
  }
  if (trigger === 'dailyReminder' && !prefs.dailyReminder) {
    return { allowed: false, reason: 'trigger-off' }
  }
  if (isOvernight(now)) return { allowed: false, reason: 'overnight' }

  if (prefs.lastFiredAt) {
    const last = new Date(prefs.lastFiredAt)
    if (!Number.isNaN(last.getTime()) && fellOnSameLocalDay(last, now)) {
      return { allowed: false, reason: 'daily-cap' }
    }
  }

  if (!WEEKLY_CAP_EXEMPT.has(trigger)) {
    if (pendingCappedAt.some((at) => fellOnSameLocalDay(at, now))) {
      return { allowed: false, reason: 'daily-cap' }
    }
    const weekStart = startOfWeekBoundary(now)
    const pendingThisWeek = pendingCappedAt.filter(
      (at) => startOfWeekBoundary(at).getTime() === weekStart.getTime(),
    ).length
    if (firedThisWeekAt(prefs, weekStart) + pendingThisWeek >= MAX_PER_WEEK) {
      return { allowed: false, reason: 'weekly-cap' }
    }
  }

  return { allowed: true }
}

type TimedCandidate = { at: Date }

export const spaceOutByMinGap = <T extends TimedCandidate>(
  existing: ReadonlyArray<Date>,
  candidates: ReadonlyArray<T>,
  minGapMs: number = MS_PER_DAY,
): T[] => {
  const claimed: Date[] = [...existing]
  const kept: T[] = []
  for (const candidate of candidates) {
    const collides = claimed.some(
      (at) => Math.abs(candidate.at.getTime() - at.getTime()) < minGapMs,
    )
    if (collides) continue
    claimed.push(candidate.at)
    kept.push(candidate)
  }
  return kept
}

export const capWithinRollingWindow = <T extends TimedCandidate>(
  existing: ReadonlyArray<Date>,
  candidates: ReadonlyArray<T>,
  maxPerWindow: number = MAX_PER_WEEK,
  windowMs: number = 7 * MS_PER_DAY,
): T[] => {
  const claimed: Date[] = [...existing]
  const kept: T[] = []
  for (const candidate of candidates) {
    const countInWindow = claimed.filter(
      (at) => Math.abs(candidate.at.getTime() - at.getTime()) < windowMs,
    ).length
    if (countInWindow >= maxPerWindow) continue
    claimed.push(candidate.at)
    kept.push(candidate)
  }
  return kept
}

const withoutLatestPastArmedTime = (prefs: NotifyPrefs, now: Date): string[] => {
  const armed = parseArmedTimes(prefs)
  const delivered = armed
    .filter((at) => at.getTime() <= now.getTime())
    .reduce<Date | null>((latest, at) => (latest === null || at > latest ? at : latest), null)
  return armed
    .filter((at) => at !== delivered)
    .map((at) => at.toISOString())
}

export const withinSharedWeeklyBudget = <T extends TimedCandidate>(
  prefs: NotifyPrefs,
  candidates: ReadonlyArray<T>,
  now: Date,
): T[] => {
  const currentWeek = startOfWeekBoundary(now)
  const unrecordedPast = unrecordedPastPhaseTimes(prefs, now)
  const lastCapped = prefs.lastCappedFiredAt ? new Date(prefs.lastCappedFiredAt) : null
  const countByWeek = new Map<number, number>([
    [currentWeek.getTime(), firedThisWeekAt(prefs, currentWeek) + unrecordedPast.length],
  ])
  const kept: T[] = []
  for (const candidate of candidates) {
    if (
      lastCapped !== null &&
      !Number.isNaN(lastCapped.getTime()) &&
      fellOnSameLocalDay(lastCapped, candidate.at)
    ) {
      continue
    }
    if (unrecordedPast.some((at) => fellOnSameLocalDay(at, candidate.at))) continue
    const week = startOfWeekBoundary(candidate.at).getTime()
    const count = countByWeek.get(week) ?? 0
    if (count >= MAX_PER_WEEK) continue
    countByWeek.set(week, count + 1)
    kept.push(candidate)
  }
  return kept
}

export const recordFiredInPrefs = (
  prefs: NotifyPrefs,
  now: Date,
  trigger: CadenceTrigger,
): NotifyPrefs => {
  const withSharedCap: NotifyPrefs = {
    ...prefs,
    lastFiredAt: now.toISOString(),
    ...(trigger === 'dailyReminder' ? { dailyReminderFiredAt: now.toISOString() } : {}),
  }

  if (WEEKLY_CAP_EXEMPT.has(trigger)) {
    return withSharedCap
  }

  const weekStart = startOfWeekBoundary(now)
  const armedAfterRecord =
    trigger === 'moonPhase'
      ? withoutLatestPastArmedTime(prefs, now)
      : prefs.armedMoonPhaseAt
  return {
    ...withSharedCap,
    ...(armedAfterRecord !== undefined ? { armedMoonPhaseAt: armedAfterRecord } : {}),
    lastCappedFiredAt: now.toISOString(),
    firedThisWeek: firedThisWeekAt(prefs, weekStart) + 1,
    weekResetAt: weekStart.toISOString(),
  }
}

export type CadenceReservation = { before: NotifyPrefs; recorded: NotifyPrefs }

const cadenceBudgetIsUntouched = (a: NotifyPrefs, b: NotifyPrefs): boolean =>
  a.lastFiredAt === b.lastFiredAt &&
  a.dailyReminderFiredAt === b.dailyReminderFiredAt &&
  a.lastCappedFiredAt === b.lastCappedFiredAt &&
  a.firedThisWeek === b.firedThisWeek &&
  a.weekResetAt === b.weekResetAt

export const releaseCadenceReservation = (
  current: NotifyPrefs,
  reservation: CadenceReservation,
): NotifyPrefs => {
  if (!cadenceBudgetIsUntouched(current, reservation.recorded)) return current
  return {
    ...current,
    lastFiredAt: reservation.before.lastFiredAt,
    dailyReminderFiredAt: reservation.before.dailyReminderFiredAt,
    lastCappedFiredAt: reservation.before.lastCappedFiredAt ?? null,
    firedThisWeek: reservation.before.firedThisWeek,
    weekResetAt: reservation.before.weekResetAt,
  }
}
