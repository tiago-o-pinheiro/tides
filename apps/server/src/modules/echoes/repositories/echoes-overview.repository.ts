import { Models } from '@tides/models'
import { prisma } from '../../../services/db/prisma'

export type OverviewMention = {
  labelId: string
  kind: string
  key: string
  display: string | null
  span: string
  capturedAt: Date
  sourceKind?: 'day' | 'dream'
  sourceId?: string
  moodEntryId: string
  localDayKey: string | null
}

export class EchoesOverviewRepository {
  latestForKind = (
    userId: string,
    kind: 'theme' | 'person' | 'place',
    take: number,
  ): Promise<OverviewMention[]> =>
    prisma.$queryRaw<OverviewMention[]>`
      SELECT l."id" AS "labelId", l."kind", l."key", l."display", m.*
      FROM "UserLabel" l
      CROSS JOIN LATERAL (
        SELECT candidates.* FROM (
        (SELECT m."span", m."capturedAt", m."moodEntryId", e."localDayKey", m."id", 'day' AS "sourceKind", e."id" AS "sourceId"
        FROM "LabelMention" m
        JOIN "MoodEntry" e ON e."id" = m."moodEntryId"
        WHERE m."labelId" = l."id" AND m."userId" = ${userId}
          AND e."userId" = ${userId} AND e."safetyFlag" = false
          AND m."removedAt" IS NULL AND m."staleAt" IS NULL
          AND position(m."span" in e."reflection") > 0
          AND (l."kind" <> 'theme' OR EXISTS (
            SELECT 1 FROM "UserMemoryFact" f
            WHERE f."moodEntryId" = e."id" AND f."userId" = ${userId} AND f."themes" ? l."key"
          ))
        ORDER BY m."capturedAt" DESC, m."id" ASC
        LIMIT 1)
        UNION ALL
        (SELECT m."span", m."capturedAt", NULL AS "moodEntryId", e."localDayKey", m."id", 'dream' AS "sourceKind", e."id" AS "sourceId"
        FROM "DreamLabelMention" m JOIN "DreamEntry" e ON e."id" = m."dreamEntryId"
        WHERE m."labelId" = l."id" AND m."userId" = ${userId} AND e."userId" = ${userId}
          AND e."safetyFlag" IS NOT TRUE AND m."removedAt" IS NULL AND m."staleAt" IS NULL
          AND position(m."span" in e."text") > 0 AND position(m."mention" in e."text") > 0
        ORDER BY m."capturedAt" DESC, m."id" ASC LIMIT 1)
        ) candidates ORDER BY candidates."capturedAt" DESC, candidates."id" ASC LIMIT 1
      ) m
      WHERE l."userId" = ${userId} AND l."kind" = ${kind}
      ORDER BY m."capturedAt" DESC, m."id" ASC, l."id" ASC
      LIMIT ${take}
    `

  firstDayKey = async (userId: string): Promise<string | null> => {
    const row = await prisma.moodEntry.findFirst({
      where: { userId, localDayKey: { not: null } },
      orderBy: { localDayKey: 'asc' },
      select: { localDayKey: true },
    })
    return row?.localDayKey ?? null
  }
}

export const summaryOf = (row: OverviewMention): Models.LabelSummary => ({
  labelId: row.labelId,
  kind: row.kind,
  key: row.key,
  display: row.display,
})
