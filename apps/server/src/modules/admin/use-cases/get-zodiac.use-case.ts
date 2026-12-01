import { AdminStatsRepository } from '../repositories/admin-stats.repository'
import { type AdminZodiac } from '../schemas/admin.schema'
import { pct } from './_admin-helpers'

export class GetZodiacUseCase {
  private readonly statsRepository = new AdminStatsRepository()

  execute = async (): Promise<AdminZodiac> => {
    const [signRows, counts] = await Promise.all([
      this.statsRepository.getSignDistribution(),
      this.statsRepository.getZodiacCounts(),
    ])

    const signDistribution = signRows
      .filter((row): row is { sign: string; count: number } => row.sign !== null)
      .map((row) => ({ sign: row.sign, count: row.count }))

    const unknownCount = signRows.find((row) => row.sign === null)?.count ?? 0

    return {
      signDistribution,
      unknownCount,
      tierFullCount: counts.tierFull,
      tierHalfCount: counts.tierHalf,
      withBirthTimeCount: counts.withBirthTime,
      withBirthTimePct: pct(counts.withBirthTime, counts.total),
    }
  }
}
