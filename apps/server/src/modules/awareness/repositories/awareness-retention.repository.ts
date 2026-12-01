import { Prisma } from '@prisma/client'
import { prisma } from '../../../services/db/prisma'

export interface AwarenessRetentionStore {
  eraseAll(userId: string): Promise<void>
  pruneClosedBefore(userId: string, cutoff: Date): Promise<void>
  pruneOrphanedClaims(userId: string): Promise<void>
}

export class PrismaAwarenessRetentionRepository implements AwarenessRetentionStore {
  constructor(private readonly transaction?: Prisma.TransactionClient) {}

  private get db(): Prisma.TransactionClient {
    return this.transaction ?? prisma
  }

  private run = async (work: (tx: Prisma.TransactionClient) => Promise<void>): Promise<void> => {
    if (this.transaction) await work(this.transaction)
    else await prisma.$transaction(work)
  }

  eraseAll = async (userId: string): Promise<void> => {
    await this.run(async (tx) => {
      await tx.awarenessClaim.deleteMany({ where: { userId } })
      await tx.awarenessEvidence.deleteMany({ where: { userId } })
      await tx.awarenessHypothesis.deleteMany({ where: { userId } })
      await tx.awarenessOpportunity.deleteMany({ where: { userId } })
      await tx.awarenessState.deleteMany({ where: { userId } })
    })
  }

  pruneClosedBefore = async (userId: string, cutoff: Date): Promise<void> => {
    await this.run(async (tx) => {
      await tx.awarenessHypothesis.deleteMany({ where: { userId, expiredAt: { lt: cutoff } } })
      await tx.awarenessOpportunity.deleteMany({ where: { userId, createdAt: { lt: cutoff } } })
    })
  }

  pruneOrphanedClaims = async (userId: string): Promise<void> => {
    await this.db.$executeRaw(Prisma.sql`
      DELETE FROM "AwarenessClaim" AS claim
      WHERE claim."userId" = ${userId}
        AND NOT EXISTS (
          SELECT 1 FROM "AwarenessHypothesis" AS hypothesis
          WHERE hypothesis."userId" = claim."userId" AND hypothesis."key" = claim."hypothesisKey"
        )
    `)
  }
}
