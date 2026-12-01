import type { FastifyBaseLogger } from 'fastify'
import type { Prisma } from '@prisma/client'
import { LEGAL_DOCUMENTS_VERSION } from '@tides/models'
import { DeleteMeUseCase } from '../../modules/user/use-cases/delete-me.use-case'
import { prisma } from '../db/prisma'
import { claimIntervalTick, holdIntervalLock } from '../interval-lock/interval-lock'

export const TERMS_DECLINE_DELETE_DAYS = 30
export const TERMS_DECLINE_SWEEP_BATCH = 50
export const TERMS_DECLINE_SWEEP_INTERVAL_MS = 60 * 60 * 1000
const LOCK_TTL_MS = 10 * 60 * 1000
const LOCK_ID = 'terms-decline-sweep-lock'
const MS_PER_DAY = 86_400_000

export const declinedDueForDeletion = (now: Date): Prisma.UserWhereInput => ({
  termsDeclinedAt: { lt: new Date(now.getTime() - TERMS_DECLINE_DELETE_DAYS * MS_PER_DAY) },
  OR: [{ termsAcceptedVersion: null }, { termsAcceptedVersion: { not: LEGAL_DOCUMENTS_VERSION } }],
})

export type TermsDeclineSweepDeps = {
  readonly now: () => Date
  readonly selectUserIds: (where: Prisma.UserWhereInput, take: number) => Promise<string[]>
  readonly deleteAccount: (userId: string, log: FastifyBaseLogger, where: Prisma.UserWhereInput) => Promise<boolean>
  readonly claimTick: (log: FastifyBaseLogger) => Promise<boolean>
  readonly holdLock: () => Promise<void>
}

const defaultDeps: TermsDeclineSweepDeps = {
  now: () => new Date(),
  selectUserIds: async (where, take) =>
    (await prisma.user.findMany({ where, select: { id: true }, orderBy: { termsDeclinedAt: 'asc' }, take })).map(
      (user) => user.id,
    ),
  deleteAccount: (userId, log, where) => new DeleteMeUseCase().executeIfStillDue(userId, where, log),
  claimTick: (log) => claimIntervalTick(log, LOCK_ID, LOCK_TTL_MS),
  holdLock: () => holdIntervalLock(LOCK_ID),
}

export const runTermsDeclineSweepTick = async (
  log: FastifyBaseLogger,
  deps: TermsDeclineSweepDeps = defaultDeps,
): Promise<void> => {
  try {
    if (!(await deps.claimTick(log))) return
    const due = declinedDueForDeletion(deps.now())
    const userIds = await deps.selectUserIds(due, TERMS_DECLINE_SWEEP_BATCH)
    let deletedCount = 0
    let failedCount = 0
    for (const userId of userIds) {
      try {
        if (await deps.deleteAccount(userId, log, due)) deletedCount += 1
        await deps.holdLock()
      } catch (error) {
        failedCount += 1
        log.error({ event: 'terms.decline_sweep.user_failed', userId, err: error }, 'Terms decline sweep failed for a user')
      }
    }
    log.info({ event: 'terms.decline_sweep.completed', deletedCount, failedCount }, 'Terms decline sweep completed')
  } catch (error) {
    log.error({ event: 'terms.decline_sweep.failed', err: error }, 'Terms decline sweep failed')
  }
}

export const startTermsDeclineSweep = (log: FastifyBaseLogger): NodeJS.Timeout => {
  void runTermsDeclineSweepTick(log)
  const interval = setInterval(() => {
    void runTermsDeclineSweepTick(log)
  }, TERMS_DECLINE_SWEEP_INTERVAL_MS)
  interval.unref()
  return interval
}
