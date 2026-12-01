import { Prisma } from '@prisma/client'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { prisma } from '../../../services/db/prisma'
import { PrismaAwarenessConsentRepository } from './awareness-consent.repository'
import { loadAwarenessEvents, loadEvidenceEntries } from './awareness-events.repository'
import { PrismaAwarenessOpportunityRepository } from './awareness-opportunity.repository'
import { PrismaAwarenessRetentionRepository } from './awareness-retention.repository'
import { PrismaAwarenessStateRepository } from './awareness-state.repository'
import { PrismaAwarenessRepository } from './awareness.repository'

const transactionStores = (tx: Prisma.TransactionClient) => ({
  repository: new PrismaAwarenessRepository(tx),
  states: new PrismaAwarenessStateRepository(tx),
  consents: new PrismaAwarenessConsentRepository(tx),
  opportunities: new PrismaAwarenessOpportunityRepository(tx),
  retention: new PrismaAwarenessRetentionRepository(tx),
  loadEvents: (userId: string, since: Date) => loadAwarenessEvents(userId, since, tx),
  loadEvidenceEntries: (userId: string, ids: readonly string[]) =>
    loadEvidenceEntries(userId, ids, tx),
})

type TransactionStores = ReturnType<typeof transactionStores>

// The User row survives Clear. Locking it orders every awareness write, including
// GET's cadence writes, with erasure and consent changes across server processes.
export const runAwarenessTransaction = async <T>(
  userId: string,
  work: (stores: TransactionStores) => Promise<T>,
): Promise<T> =>
  prisma.$transaction(
    async (tx) => {
      const users = await tx.$queryRaw<{ id: string }[]>(
        Prisma.sql`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`,
      )
      if (users.length === 0) {
        throw new DomainError({
          code: 'USER_NOT_FOUND',
          message: 'Your account could not be found.',
          statusCode: StatusCodes.NOT_FOUND,
        })
      }
      return work(transactionStores(tx))
    },
    { maxWait: 10_000, timeout: 15_000 },
  )
