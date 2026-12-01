import { Prisma, type InsightItem } from '@prisma/client'
import { Models } from '@tides/models'
import { prisma } from '../../../services/db/prisma'

export class DiaryRepository {
  insights = (userId: string, ids: string[], locale: string | undefined): Promise<InsightItem[]> =>
    ids.length === 0
      ? Promise.resolve([])
      : prisma.$queryRaw<InsightItem[]>`
      SELECT DISTINCT ON (i."moodEntryId") i.* FROM "InsightItem" i
      WHERE i."userId" = ${userId} AND i."moodEntryId" IN (${Prisma.join(ids)}) AND i."cadence" = 'daily'
      ORDER BY i."moodEntryId", (i."locale" = ${locale ?? ''}) DESC, i."createdAt" DESC, i."id" ASC
    `

  mentions = (
    userId: string,
    ids: string[],
  ): Promise<Array<Models.LabelSummary & { moodEntryId: string }>> =>
    ids.length === 0
      ? Promise.resolve([])
      : prisma.$queryRaw`
      SELECT "moodEntryId", "labelId", "kind", "key", "display" FROM (
        SELECT m."moodEntryId", l."id" AS "labelId", l."kind", l."key", l."display",
          row_number() OVER (PARTITION BY m."moodEntryId" ORDER BY m."createdAt", m."id") AS rn
        FROM "LabelMention" m JOIN "UserLabel" l ON l."id" = m."labelId"
        JOIN "MoodEntry" e ON e."id" = m."moodEntryId"
        WHERE m."userId" = ${userId} AND l."userId" = ${userId} AND e."userId" = ${userId}
          AND m."moodEntryId" IN (${Prisma.join(ids)}) AND e."safetyFlag" = false
          AND m."removedAt" IS NULL AND m."staleAt" IS NULL AND position(m."span" in e."reflection") > 0
          AND (l."kind" <> 'theme' OR EXISTS (SELECT 1 FROM "UserMemoryFact" f
            WHERE f."moodEntryId" = e."id" AND f."userId" = ${userId} AND f."themes" ? l."key"))
      ) live WHERE rn <= 3 ORDER BY "moodEntryId", rn
    `
}
