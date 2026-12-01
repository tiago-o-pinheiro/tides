import { Prisma } from '@prisma/client'
import { prisma } from '../services/db/prisma'
import type { EraseStore } from './erase-entry-logic'

const awarenessEvidenceIds = (entryId: string): string[] => [`event:${entryId}`, entryId]

const storeFor = (tx: Prisma.TransactionClient): EraseStore => ({
  readOwner: async (entryId, lock) => {
    if (lock) {
      const rows = await tx.$queryRaw<{ userId: string }[]>`SELECT "userId" FROM "MoodEntry" WHERE "id" = ${entryId} FOR UPDATE`
      return rows[0]?.userId ?? null
    }
    const entry = await tx.moodEntry.findUnique({ where: { id: entryId }, select: { userId: true } })
    return entry?.userId ?? null
  },
  countDependents: async (moodEntryId) => ({
    entryReplies: await tx.entryReply.count({ where: { moodEntryId } }),
    threadChoices: await tx.threadChoice.count({ where: { moodEntryId } }),
    labelMentions: await tx.labelMention.count({ where: { moodEntryId } }),
    memoryFacts: await tx.userMemoryFact.count({ where: { moodEntryId } }),
    insightItems: await tx.insightItem.count({ where: { moodEntryId } }),
    weatherSnapshots: await tx.weatherSnapshot.count({ where: { moodEntryId } }),
  }),
  countOrphanLabels: (userId, entryId) =>
    tx.userLabel.count({ where: { userId, mentions: { none: { moodEntryId: { not: entryId } } } } }),
  echoRows: async (userId, entryId) =>
    (
      await tx.insightItem.findMany({
        where: { userId, readingJson: { path: ['echo', 'moodEntryId'], equals: entryId } },
        select: { id: true, moodEntryId: true, locale: true, readingJson: true },
      })
    ).filter((row) => row.moodEntryId !== entryId),
  countResumedLinks: (userId, entryId) => tx.threadChoice.count({ where: { userId, resumedInEntryId: entryId } }),
  countAwarenessEvidence: (userId, entryId) =>
    tx.awarenessEvidence.count({ where: { userId, evidenceId: { in: awarenessEvidenceIds(entryId) } } }),
  updateReading: async ({ id, readingJson, body }) => {
    await tx.insightItem.update({ where: { id }, data: { readingJson, body } })
  },
  clearResumedLinks: async (userId, entryId) => {
    await tx.threadChoice.updateMany({ where: { userId, resumedInEntryId: entryId }, data: { resumedInEntryId: null } })
  },
  deleteAwarenessEvidence: async (userId, entryId) => {
    await tx.awarenessEvidence.deleteMany({ where: { userId, evidenceId: { in: awarenessEvidenceIds(entryId) } } })
  },
  deleteEntry: async (entryId) => {
    await tx.moodEntry.delete({ where: { id: entryId } })
  },
  deleteOrphanLabels: async (userId) => {
    await tx.userLabel.deleteMany({ where: { userId, mentions: { none: {} } } })
  },
})

export const withEraseStore = <T>(work: (store: EraseStore) => Promise<T>): Promise<T> =>
  prisma.$transaction((tx) => work(storeFor(tx)), { maxWait: 10_000, timeout: 30_000 })
