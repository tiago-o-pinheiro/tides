import type { Models } from '@tides/models'
import type {
  AdminActivationBucketRow,
  AdminActivationCaps,
} from '../repositories/admin-growth.repository'
import { pct } from './_admin-helpers'

export const ACTIVATION_MIN_AGE_DAYS = 14
export const ACTIVATION_SECOND_DAY_MIN_DAYS = 2
export const ACTIVATION_SEVENTH_CHECK_IN_MIN_ENTRIES = 7

export const ACTIVATION_CAPS: AdminActivationCaps = {
  entries: ACTIVATION_SEVENTH_CHECK_IN_MIN_ENTRIES,
  days: ACTIVATION_SECOND_DAY_MIN_DAYS,
}

const reachesStep: Record<Models.AdminActivationStepKey, (row: AdminActivationBucketRow) => boolean> =
  {
    'signed-up': () => true,
    onboarded: (row) => row.onboarded,
    'first-check-in': (row) => row.onboarded && row.entries >= 1,
    'second-day': (row) => row.onboarded && row.days >= ACTIVATION_SECOND_DAY_MIN_DAYS,
    'seventh-check-in': (row) =>
      row.onboarded &&
      row.days >= ACTIVATION_SECOND_DAY_MIN_DAYS &&
      row.entries >= ACTIVATION_SEVENTH_CHECK_IN_MIN_ENTRIES,
  }

const ACTIVATION_ORDER: readonly Models.AdminActivationStepKey[] = [
  'signed-up',
  'onboarded',
  'first-check-in',
  'second-day',
  'seventh-check-in',
]

export const activationSteps = (
  buckets: readonly AdminActivationBucketRow[],
): Models.AdminActivationStep[] => {
  const counts = ACTIVATION_ORDER.map((step) =>
    buckets.filter(reachesStep[step]).reduce((sum, row) => sum + row.users, 0),
  )
  return ACTIVATION_ORDER.map((step, index) => {
    const count = counts[index] ?? 0
    const previous = index === 0 ? null : (counts[index - 1] ?? 0)
    return {
      step,
      count,
      conversionPct: previous === null || previous === 0 ? null : pct(count, previous),
    }
  })
}
