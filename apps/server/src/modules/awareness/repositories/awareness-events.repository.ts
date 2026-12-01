import type { Prisma } from '@prisma/client'
import type { AwarenessEvent } from '@tides/awareness-engine'
import { prisma } from '../../../services/db/prisma'
import { toAwarenessEvents } from '../adapters/to-awareness-events'

export const AWARENESS_LOOKBACK_DAYS = 180

const MS_PER_DAY = 86_400_000

export const awarenessLookbackStart = (now: Date): Date => new Date(now.getTime() - AWARENESS_LOOKBACK_DAYS * MS_PER_DAY)

export const loadAwarenessEvents = async (
  userId: string,
  since: Date,
  db: Prisma.TransactionClient = prisma,
): Promise<{ events: AwarenessEvent[]; entryCount: number }> => {
  const rows = await db.moodEntry.findMany({
    where: { userId, capturedAt: { gte: since } },
    orderBy: { capturedAt: 'asc' },
    select: {
      id: true,
      capturedAt: true,
      localDayKey: true,
      moodSlot: true,
      descriptor: true,
      safetyFlag: true,
      memoryFact: { select: { themes: true } },
    },
  })
  return { events: toAwarenessEvents(rows), entryCount: rows.length }
}

export type EvidenceEntry = { readonly id: string; readonly day: string }

export const loadEvidenceEntries = async (
  userId: string,
  entryIds: readonly string[],
  db: Prisma.TransactionClient = prisma,
): Promise<EvidenceEntry[]> => {
  if (entryIds.length === 0) return []
  const rows = await db.moodEntry.findMany({
    where: { userId, id: { in: [...entryIds] }, safetyFlag: false },
    select: { id: true, localDayKey: true, capturedAt: true },
  })
  return rows.map((row) => ({ id: row.id, day: row.localDayKey ?? row.capturedAt.toISOString().slice(0, 10) }))
}
