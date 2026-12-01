import type { InsightItem } from '@prisma/client'
import { EntityRepository } from '../../../core/entity-repository/entity.repository'

export const InsightItemInclude = {} as const

export class InsightItemRepository extends EntityRepository<'insightItem', typeof InsightItemInclude> {
  constructor() {
    super('insightItem', InsightItemInclude)
  }

  findActiveSince = (
    userId: string,
    since: Date,
    locale: string,
  ): Promise<InsightItem[]> =>
    this.getMany({
      where: {
        userId,
        cadence: 'daily',
        source: 'canned',
        moodEntryId: null,
        locale,
        createdAt: { gte: since },
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    })
}
