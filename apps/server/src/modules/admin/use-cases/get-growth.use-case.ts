import type { Models } from '@tides/models'
import {
  AdminGrowthRepository,
  SIGN_IN_METHOD_PRECEDENCE,
} from '../repositories/admin-growth.repository'
import { AdminStatsRepository } from '../repositories/admin-stats.repository'
import { ACTIVATION_CAPS, ACTIVATION_MIN_AGE_DAYS, activationSteps } from './_activation'
import { adminStat, isSmallSample } from './_admin-stat'
import { ADMIN_DEFAULT_RANGE_DAYS, addDays, dayKeyOf, trailingDaysWindow } from './_admin-window'

export class GetGrowthUseCase {
  private readonly statsRepository = new AdminStatsRepository()
  private readonly growthRepository = new AdminGrowthRepository()

  execute = async (
    query: Models.AdminRangeQuery,
    now: Date = new Date(),
  ): Promise<Models.AdminGrowth> => {
    const range = query.range ?? ADMIN_DEFAULT_RANGE_DAYS
    const window = trailingDaysWindow(range, now)
    const today = new Date(`${window.endDay}T00:00:00.000Z`)
    const cohortEnd = addDays(today, -ACTIVATION_MIN_AGE_DAYS)

    const [series, splits, buckets] = await Promise.all([
      this.statsRepository.getSignupSeries(window.start),
      this.growthRepository.getSignupSplits(window.start),
      this.growthRepository.getActivationBuckets(window.start, addDays(cohortEnd, 1), ACTIVATION_CAPS),
    ])

    const steps = activationSteps(buckets)
    const cohortSize = steps[0]?.count ?? 0
    const signedUp = splits
      .filter((row) => row.kind === 'method')
      .reduce((sum, row) => sum + row.count, 0)
    const methodCount = (method: Models.AdminSignInMethod): number =>
      splits.find((row) => row.kind === 'method' && row.key === method)?.count ?? 0

    return {
      asOf: now.toISOString(),
      range,
      window: { startDay: window.startDay, endDay: window.endDay },
      signups: { total: adminStat(signedUp), series },
      signInMethods: {
        precedence: [...SIGN_IN_METHOD_PRECEDENCE],
        counts: SIGN_IN_METHOD_PRECEDENCE.map((method) => ({ method, count: methodCount(method) })),
      },
      languages: splits
        .filter((row) => row.kind === 'language')
        .map((row) => ({ key: row.key, count: row.count })),
      activation: {
        minAgeDays: ACTIVATION_MIN_AGE_DAYS,
        cohortStart: window.startDay,
        cohortEnd: dayKeyOf(cohortEnd),
        smallSample: isSmallSample(cohortSize),
        steps,
      },
    }
  }
}
