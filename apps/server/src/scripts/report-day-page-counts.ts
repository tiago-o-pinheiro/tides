import type { Prisma } from '@prisma/client'

export type DayPageCounts = {
  entriesWithReply: number
  replyTurns: number
  threadsKept: number
  threadsResumed: number
  threadsDropped: number
  mentionsWritten: number
  mentionsRemoved: number
}

type CountArgs = { where?: Record<string, unknown> }

export type DayPageCountsClient = {
  entryReply: {
    count: () => Promise<number>
    countDistinctEntries: () => Promise<number>
  }
  threadChoice: { count: (args?: CountArgs) => Promise<number> }
  labelMention: { count: (args?: CountArgs) => Promise<number> }
}

const isSet = { not: null }

export const readDayPageCounts = async (db: DayPageCountsClient): Promise<DayPageCounts> => {
  const [
    entriesWithReply,
    replyTurns,
    threadsKept,
    threadsResumed,
    threadsDropped,
    mentionsWritten,
    mentionsRemoved,
  ] = await Promise.all([
    db.entryReply.countDistinctEntries(),
    db.entryReply.count(),
    db.threadChoice.count({ where: { chosenAt: isSet } }),
    db.threadChoice.count({ where: { resumedAt: isSet } }),
    db.threadChoice.count({ where: { droppedAt: isSet } }),
    db.labelMention.count(),
    db.labelMention.count({ where: { removedAt: isSet } }),
  ])
  return {
    entriesWithReply,
    replyTurns,
    threadsKept,
    threadsResumed,
    threadsDropped,
    mentionsWritten,
    mentionsRemoved,
  }
}

export const formatDayPageCounts = (counts: DayPageCounts): string[] => [
  'Day page (counts only, never content):',
  `  entries with at least one reply   ${counts.entriesWithReply}`,
  `  reply turns                       ${counts.replyTurns}`,
  `  threads kept                      ${counts.threadsKept}`,
  `  threads resumed                   ${counts.threadsResumed}`,
  `  threads dropped                   ${counts.threadsDropped}`,
  `  label mentions written            ${counts.mentionsWritten}`,
  `  label mentions removed            ${counts.mentionsRemoved}`,
]

export const dayPageCountsClientFor = (db: Prisma.TransactionClient): DayPageCountsClient => ({
  entryReply: {
    count: () => db.entryReply.count(),
    countDistinctEntries: async () =>
      (await db.entryReply.groupBy({ by: ['moodEntryId'], _count: { _all: true } })).length,
  },
  threadChoice: { count: (args) => db.threadChoice.count(args) },
  labelMention: { count: (args) => db.labelMention.count(args) },
})
