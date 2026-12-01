import { AdminProductRepository } from '../repositories/admin-product.repository'
import { tidesPlusConfig } from '../../../services/tides-plus/config'
import { AdminStatsRepository } from '../repositories/admin-stats.repository'
import { type AdminOverview } from '../schemas/admin.schema'
import { MS_PER_DAY, pct, round1 } from './_admin-helpers'

export class GetOverviewUseCase {
  private readonly productRepository = new AdminProductRepository()
  private readonly statsRepository = new AdminStatsRepository()

  execute = async (): Promise<AdminOverview> => {
    const now = Date.now()
    const since = (days: number): Date => new Date(now - days * MS_PER_DAY)

    const [
      userCounts,
      entryCounts,
      activeCounts,
      languageSplit,
      productCounts,
      astrologyEnabledCount,
    ] = await Promise.all([
      this.statsRepository.getUserOverviewCounts(),
      this.statsRepository.getEntryOverviewCounts(since(7), since(30)),
      this.statsRepository.getActiveUserCounts(since(1), since(7), since(30)),
      this.statsRepository.getLanguageSplit(),
      this.productRepository.getCounts(since(7), since(30)),
      this.productRepository.countEffectiveAstrology(new Date(now)),
    ])

    const { dau, wau, mau } = activeCounts

    return {
      ...productCounts,
      activatedPct: pct(productCounts.activatedCount, userCounts.total),
      astrologyEnabledCount,
      paywallEnabled: tidesPlusConfig.paywallEnabled(),
      freeWhileSmall: tidesPlusConfig.freeWhileSmall(),
      totalUsers: userCounts.total,
      onboardedCount: userCounts.onboarded,
      onboardedPct: pct(userCounts.onboarded, userCounts.total),
      withBirthDataCount: userCounts.withBirthData,
      withBirthDataPct: pct(userCounts.withBirthData, userCounts.total),
      totalEntries: entryCounts.total,
      entriesLast7d: entryCounts.last7d,
      entriesLast30d: entryCounts.last30d,
      dau,
      wau,
      mau,
      stickiness: pct(dau, mau),
      avgEntriesPerUser: userCounts.total === 0 ? 0 : round1(entryCounts.total / userCounts.total),
      languageSplit,
    }
  }
}
