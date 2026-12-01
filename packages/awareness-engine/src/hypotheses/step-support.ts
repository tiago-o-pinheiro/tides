import { dayKeyToEpochDay, epochDayToDayKey } from '../local-day'

export type StepSupportInput = {
  readonly support: number
  readonly supportDay: string
  readonly asOfDay: string
  readonly activeDays: readonly string[]
  readonly observed: boolean
  readonly halfLifeDays: number
}

export type StepSupportResult = { readonly support: number; readonly supportDay: string; readonly steps: number }

const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const isValidDayKey = (dayKey: string): boolean => {
  if (!DAY_KEY_PATTERN.test(dayKey)) return false
  const epochDay = dayKeyToEpochDay(dayKey)
  return Number.isFinite(epochDay) && epochDayToDayKey(epochDay) === dayKey
}

export const stepSupport = (input: StepSupportInput): StepSupportResult => {
  const { support, supportDay, asOfDay, activeDays, observed, halfLifeDays } = input
  const from = dayKeyToEpochDay(supportDay)
  const through = dayKeyToEpochDay(asOfDay)
  const steps = new Set(
    activeDays.filter((day) => {
      if (!isValidDayKey(day)) return false
      const epochDay = dayKeyToEpochDay(day)
      return epochDay > from && epochDay <= through
    }),
  ).size
  if (steps === 0) return { support, supportDay, steps: 0 }
  const retained = Math.pow(Math.pow(0.5, 1 / halfLifeDays), steps)
  const next = observed ? support * retained + (1 - retained) : support * retained
  return { support: next, supportDay: asOfDay, steps }
}
