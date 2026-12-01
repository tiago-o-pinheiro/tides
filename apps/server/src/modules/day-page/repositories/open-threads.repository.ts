import { prisma } from '../../../services/db/prisma'

export type OpenThreadRow = {
  sourceEntryId: string
  label: string
  state: 'open' | 'kept'
  threadId: string | null
  capturedAt: Date
}

export class OpenThreadsRepository {
  list = (userId: string, since: Date, now: Date): Promise<OpenThreadRow[]> =>
    prisma.$queryRaw<OpenThreadRow[]>`
      SELECT e."id" AS "sourceEntryId", COALESCE(t."label", f."openThread"->>'label') AS "label",
        CASE WHEN t."activeFor" = ${userId} THEN 'kept' ELSE 'open' END AS "state",
        t."id" AS "threadId", e."capturedAt"
      FROM "MoodEntry" e
      JOIN "UserMemoryFact" f ON f."moodEntryId" = e."id" AND f."userId" = ${userId}
      LEFT JOIN "ThreadChoice" t ON t."moodEntryId" = e."id"
      WHERE e."userId" = ${userId} AND e."safetyFlag" = false AND e."capturedAt" <= ${now}
        AND (f."sourceTextHash" = md5(e."reflection")
          OR (f."sourceTextHash" IS NULL AND e."updatedAt" <= f."createdAt"))
        AND jsonb_typeof(f."openThread"->'label') = 'string'
        AND length(btrim(f."openThread"->>'label')) BETWEEN 1 AND 44
        AND ((t."id" IS NULL AND e."capturedAt" >= ${since})
          OR (t."userId" = ${userId} AND t."activeFor" IS NULL AND e."capturedAt" >= ${since}
            AND t."declinedAt" IS NULL AND t."droppedAt" IS NULL AND t."resumedAt" IS NULL)
          OR (t."userId" = ${userId} AND t."activeFor" = ${userId} AND t."chosenAt" >= ${since}
            AND t."chosenAt" <= ${now} AND t."declinedAt" IS NULL
            AND t."droppedAt" IS NULL AND t."resumedAt" IS NULL))
      ORDER BY (t."activeFor" = ${userId}) DESC NULLS LAST, e."capturedAt" DESC, e."id" ASC
      LIMIT 30
    `
}
