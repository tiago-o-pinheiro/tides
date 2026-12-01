import { Prisma } from '@prisma/client'
import { prisma } from '../../../services/db/prisma'
import { adminEmailExclusion, entryLocalDay } from './admin-sql'

export type AdminCohortRow = {
  kind: 'size' | 'cell'
  weekStart: string
  week: number | null
  people: number
}

export class AdminCohortsRepository {
  getCohortRows = (firstWeekKey: string, currentWeekKey: string): Promise<AdminCohortRow[]> =>
    prisma.$queryRaw<AdminCohortRow[]>(Prisma.sql`
      WITH members AS (
        SELECT u."id", date_trunc('week', u."createdAt")::date AS week_start
        FROM "User" u
        WHERE u."createdAt" >= ${firstWeekKey}::date
          AND u."createdAt" < ${currentWeekKey}::date
          ${adminEmailExclusion()}
      ), activity AS (
        SELECT DISTINCT mem."id", mem.week_start,
          (date_trunc('week', (${entryLocalDay})::timestamp)::date - mem.week_start) / 7 AS week
        FROM members mem
        JOIN "MoodEntry" m ON m."userId" = mem."id"
        WHERE m."capturedAt" >= mem.week_start - 2
      )
      SELECT 'size' AS "kind", to_char(week_start, 'YYYY-MM-DD') AS "weekStart",
        NULL::int AS "week", COUNT(*)::int AS "people"
      FROM members GROUP BY week_start
      UNION ALL
      SELECT 'cell', to_char(week_start, 'YYYY-MM-DD'), week::int, COUNT(DISTINCT "id")::int
      FROM activity WHERE week >= 0 GROUP BY week_start, week
    `)
}
