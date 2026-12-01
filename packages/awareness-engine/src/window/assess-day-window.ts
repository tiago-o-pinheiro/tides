import { dayKeyToEpochDay } from '../local-day'

export interface DayWindowGates {
  readonly windowMaxDays: number
  readonly minEntries: number
  readonly densityMin: number
  readonly coverageMin: number
}

export interface DayWindowAssessment<T> {
  readonly days: T[]
  readonly spanDays: number
  readonly coverage: number
  readonly dark: boolean
  readonly coverageSuppressed: boolean
}

export const assessDayWindow = <T extends { readonly localDayKey: string }>(
  items: readonly T[],
  gates: DayWindowGates,
  isCovered: (item: T) => boolean,
): DayWindowAssessment<T> => {
  const byKey = new Map<string, T>()
  for (const item of items) byKey.set(item.localDayKey, item)
  const sorted = [...byKey.values()].sort((a, b) => (a.localDayKey < b.localDayKey ? -1 : 1))

  if (sorted.length === 0) {
    return { days: [], spanDays: 0, coverage: 0, dark: true, coverageSuppressed: true }
  }

  const lastEpoch = dayKeyToEpochDay(sorted[sorted.length - 1]!.localDayKey)
  const days = sorted.filter((item) => lastEpoch - dayKeyToEpochDay(item.localDayKey) < gates.windowMaxDays)
  const firstEpoch = dayKeyToEpochDay(days[0]!.localDayKey)
  const spanDays = lastEpoch - firstEpoch + 1
  const coverage = days.filter(isCovered).length / days.length
  const density = days.length / spanDays
  const dark = days.length < gates.minEntries || density < gates.densityMin

  return { days, spanDays, coverage, dark, coverageSuppressed: coverage < gates.coverageMin }
}
