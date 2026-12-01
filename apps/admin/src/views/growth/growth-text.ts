import type { Models } from '@tides/models'
import { countNoun, formatCount, formatDay, formatDayRange, formatPct, sharePct } from '../../core/format'
import { dayKeysBetween, trailingAverage, zeroFill } from '../../core/series'
import type { BarPoint } from '../../ui/bar-series'

type ActivationStepKey = Models.AdminActivationStepKey
type Activation = Models.AdminGrowth['activation']

export const AVERAGE_DAYS = 7

export const ACTIVATION_LABELS: Record<ActivationStepKey, string> = {
  'signed-up': 'Signed up',
  onboarded: 'Finished onboarding',
  'first-check-in': 'First check-in',
  'second-day': 'Came back a second day',
  'seventh-check-in': 'Seventh check-in',
}

export const SIGN_IN_LABELS: Record<Models.AdminSignInMethod, string> = {
  apple: 'Apple',
  google: 'Google',
  email: 'Email',
  unknown: 'Not known',
}

export const signupPoints = (growth: Models.AdminGrowth, now: Date): BarPoint[] => {
  const days = zeroFill(dayKeysBetween(growth.window.startDay, growth.window.endDay), growth.signups.series)
  const averages = trailingAverage(
    days.map((day) => day.count),
    AVERAGE_DAYS,
  )
  return days.map((day, index) => ({
    key: day.date,
    label: formatDay(day.date, now),
    value: day.count,
    average: averages[index] ?? null,
  }))
}

export const signupTooltip = (point: BarPoint): string[] => {
  const count = point.value ?? 0
  const lines = [point.label, countNoun(count, 'new account', 'new accounts')]
  const average = point.average ?? null
  return average === null ? lines : [...lines, `7-day average ${average.toFixed(1)}`]
}

export const precedenceText = (precedence: readonly Models.AdminSignInMethod[]): string => {
  const order = precedence.map((method) => SIGN_IN_LABELS[method])
  return `An account that could use more than one method is counted once, in this order: ${order.join(', ')}.`
}

const countOf = (activation: Activation, step: ActivationStepKey): number =>
  activation.steps.find((entry) => entry.step === step)?.count ?? 0

export const cohortSize = (activation: Activation): number => countOf(activation, 'signed-up')

export const cohortSentence = (activation: Activation, now: Date): string => {
  const size = cohortSize(activation)
  const accounts = countNoun(size, 'account', 'accounts')
  const joined = formatDayRange(activation.cohortStart, activation.cohortEnd, now)
  return `The ${accounts} that joined ${joined}, old enough to have reached every step`
}

export const reachedText = (activation: Activation, step: ActivationStepKey, now: Date): string => {
  const size = cohortSize(activation)
  const share = formatPct(sharePct(countOf(activation, step), size))
  return `${share} of the ${formatCount(size)} who joined ${formatDayRange(activation.cohortStart, activation.cohortEnd, now)}`
}

export const reachedCount = countOf

export const largestDrop = (steps: readonly Models.AdminActivationStep[]): ActivationStepKey | null => {
  const dropping = steps.filter(
    (step): step is Models.AdminActivationStep & { conversionPct: number } =>
      step.conversionPct !== null && step.conversionPct < 100,
  )
  if (dropping.length === 0) return null
  return dropping.reduce((lowest, step) => (step.conversionPct < lowest.conversionPct ? step : lowest)).step
}

export const conversionText = (conversionPct: number | null): string | null =>
  conversionPct === null ? null : `${formatPct(conversionPct)} of the step before`
