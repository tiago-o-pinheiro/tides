import { AdminStatsRepository } from '../repositories/admin-stats.repository'
import { type AdminActivity } from '../schemas/admin.schema'
import { MS_PER_DAY } from './_admin-helpers'

const WINDOW_DAYS = 90

export class GetActivityUseCase {
  private readonly statsRepository = new AdminStatsRepository()

  execute = async (): Promise<AdminActivity> => {
    const cutoff = new Date(Date.now() - WINDOW_DAYS * MS_PER_DAY)

    const [signups, entries] = await Promise.all([
      this.statsRepository.getSignupSeries(cutoff),
      this.statsRepository.getEntrySeries(cutoff),
    ])

    return { signups, entries }
  }
}
