import type { Models } from '@tides/models'
import { AdminExplorationRepository } from '../repositories/admin-exploration.repository'
import { MS_PER_DAY } from './_admin-helpers'
import {
  EXPLORATION_MINIMUM_SEGMENT_USERS,
  explorationPeriod,
  explorationTrend,
} from './_exploration-response'

export class GetExplorationUseCase {
  private readonly repository = new AdminExplorationRepository()

  execute = async (query: Models.AdminExplorationQuery): Promise<Models.AdminExploration> => {
    const now = new Date()
    const days = query.days ?? 30
    const language = query.language ?? 'all'
    const basis = query.basis ?? 'people'
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
    const start = new Date(end.getTime() - days * MS_PER_DAY)
    const previousStart = new Date(start.getTime() - days * MS_PER_DAY)
    const options = { language, basis, start, end, previousStart }
    const signs = await this.repository.getEligibleSigns(language, now)
    const [aggregates, product] = await Promise.all([
      this.repository.getAggregates(options, signs),
      this.repository.getProductAggregates(options),
    ])
    return {
      days,
      language,
      basis,
      asOf: now.toISOString(),
      window: {
        start: start.toISOString(),
        end: end.toISOString(),
        previousStart: previousStart.toISOString(),
      },
      minimumSegmentUsers: EXPLORATION_MINIMUM_SEGMENT_USERS,
      current: explorationPeriod(
        aggregates,
        product.find((row) => row.period === 'current'),
        'current',
      ),
      previous: explorationPeriod(
        aggregates,
        product.find((row) => row.period === 'previous'),
        'previous',
      ),
      trend: explorationTrend(aggregates, start, days),
    }
  }
}
