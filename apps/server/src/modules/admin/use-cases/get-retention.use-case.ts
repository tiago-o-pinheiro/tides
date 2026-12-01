import {
  AdminStatsRepository,
  type AdminRetentionCohortCounts,
} from '../repositories/admin-stats.repository'
import { type AdminRetention } from '../schemas/admin.schema'
import { pct } from './_admin-helpers'

export class GetRetentionUseCase {
  private readonly statsRepository = new AdminStatsRepository()

  execute = async (): Promise<AdminRetention> => {
    const cohortCounts = await this.statsRepository.getRetentionCohorts(new Date())

    const cohorts = cohortCounts.map((cohort) => ({
      cohortWeek: cohort.cohortWeek,
      size: cohort.size,
      day2Retained: cohort.day2Retained,
      day2Eligible: cohort.day2Eligible,
      day7Retained: cohort.day7Retained,
      day7Eligible: cohort.day7Eligible,
      day30Retained: cohort.day30Retained,
      day30Eligible: cohort.day30Eligible,
      day2Pct: pct(cohort.day2Retained, cohort.day2Eligible),
      day7Pct: pct(cohort.day7Retained, cohort.day7Eligible),
      day30Pct: pct(cohort.day30Retained, cohort.day30Eligible),
    }))

    const sum = (select: (cohort: AdminRetentionCohortCounts) => number): number =>
      cohortCounts.reduce((total, cohort) => total + select(cohort), 0)

    const day2Retained = sum((c) => c.day2Retained)
    const day2Eligible = sum((c) => c.day2Eligible)
    const day7Retained = sum((c) => c.day7Retained)
    const day7Eligible = sum((c) => c.day7Eligible)
    const day30Retained = sum((c) => c.day30Retained)
    const day30Eligible = sum((c) => c.day30Eligible)

    return {
      cohorts,
      overallDay2Pct: pct(day2Retained, day2Eligible),
      overallDay7Pct: pct(day7Retained, day7Eligible),
      overallDay30Pct: pct(day30Retained, day30Eligible),
      overallDay2Retained: day2Retained,
      overallDay2Eligible: day2Eligible,
      overallDay7Retained: day7Retained,
      overallDay7Eligible: day7Eligible,
      overallDay30Retained: day30Retained,
      overallDay30Eligible: day30Eligible,
    }
  }
}
