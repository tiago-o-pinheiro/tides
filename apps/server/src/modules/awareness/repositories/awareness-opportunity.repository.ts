import type { Prisma } from '@prisma/client'
import type { OpportunityShow } from '@tides/awareness-engine'
import { prisma } from '../../../services/db/prisma'

export type OpportunityMark = {
  readonly type: OpportunityShow['type']
  readonly key: string
  readonly localDay: string
}

export type StoredOpportunity = OpportunityShow & { readonly status: string; readonly createdAt: Date }

export interface AwarenessOpportunityStore {
  loadAll(userId: string): Promise<StoredOpportunity[]>
  loadShows(userId: string, type: OpportunityShow['type'], sinceDay: string): Promise<OpportunityShow[]>
  recordShown(userId: string, mark: OpportunityMark): Promise<void>
  markActed(userId: string, mark: OpportunityMark): Promise<void>
}

export class PrismaAwarenessOpportunityRepository implements AwarenessOpportunityStore {
  constructor(private readonly db: Prisma.TransactionClient = prisma) {}

  loadAll = async (userId: string): Promise<StoredOpportunity[]> => {
    const rows = await this.db.awarenessOpportunity.findMany({
      where: { userId },
      orderBy: [{ localDay: 'asc' }, { createdAt: 'asc' }],
      select: { key: true, type: true, localDay: true, status: true, createdAt: true },
    })
    return rows.flatMap((row) =>
      row.type === 'echoes_card'
        ? [{ key: row.key, type: row.type, localDay: row.localDay, status: row.status, createdAt: row.createdAt }]
        : [],
    )
  }

  loadShows = async (userId: string, type: OpportunityShow['type'], sinceDay: string): Promise<OpportunityShow[]> => {
    const rows = await this.db.awarenessOpportunity.findMany({
      where: { userId, type, localDay: { gte: sinceDay } },
      select: { key: true, type: true, localDay: true },
    })
    return rows.map((row) => ({ key: row.key, type, localDay: row.localDay }))
  }

  recordShown = async (userId: string, mark: OpportunityMark): Promise<void> => {
    await this.db.awarenessOpportunity.createMany({
      data: [{ userId, key: mark.key, type: mark.type, localDay: mark.localDay, status: 'shown' }],
      skipDuplicates: true,
    })
  }

  markActed = async (userId: string, mark: OpportunityMark): Promise<void> => {
    await this.db.awarenessOpportunity.updateMany({
      where: { userId, type: mark.type, key: mark.key, localDay: mark.localDay },
      data: { status: 'acted' },
    })
  }
}
