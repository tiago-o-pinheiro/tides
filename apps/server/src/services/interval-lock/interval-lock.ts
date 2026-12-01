import type { FastifyBaseLogger } from 'fastify'
import { isUniqueConstraintError } from '../../core/errors/prisma-error'
import { prisma } from '../db/prisma'

// Generic distributed lock for any recurring background tick, lifted
// verbatim out of weekly-sweep.ts (Phase 4) with the lock id and TTL
// parameterized. `completedAt` stays null on the OneOffRun row: this is a
// recurring heartbeat, not the one-shot run that model was introduced for.
// `startedAt` is the whole lock.
export const claimIntervalTick = async (
  log: FastifyBaseLogger,
  lockId: string,
  lockTtlMs: number,
): Promise<boolean> => {
  const reclaimableBefore = new Date(Date.now() - lockTtlMs)
  const { count } = await prisma.oneOffRun.updateMany({
    where: { id: lockId, startedAt: { lt: reclaimableBefore } },
    data: { startedAt: new Date() },
  })
  if (count === 1) return true

  try {
    await prisma.oneOffRun.create({ data: { id: lockId } })
    return true
  } catch (error) {
    if (isUniqueConstraintError(error)) return false
    log.error({ event: 'interval_lock.claim_failed', lockId, err: error }, 'Interval lock claim failed')
    return false
  }
}

export const holdIntervalLock = async (lockId: string): Promise<void> => {
  await prisma.oneOffRun.updateMany({
    where: { id: lockId },
    data: { startedAt: new Date() },
  })
}

// Makes the lock immediately reclaimable, rather than waiting for it to age
// past lockTtlMs. Only correct for a caller whose own tick interval is
// SHORTER than its lock TTL (memory-backfill: 60s ticks, 10min TTL) -- without
// an explicit release, every tick after the first would find the row still
// "fresh" (holdIntervalLock keeps refreshing startedAt while a tick runs) and
// silently no-op. weekly-sweep's 15min interval is already longer than its
// 10min TTL, so it needs no release and must keep using claimIntervalTick /
// holdIntervalLock exactly as before.
export const releaseIntervalTick = async (lockId: string): Promise<void> => {
  await prisma.oneOffRun.updateMany({
    where: { id: lockId },
    data: { startedAt: new Date(0) },
  })
}
