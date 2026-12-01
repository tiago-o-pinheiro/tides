import { Prisma } from '@prisma/client'
import { prisma } from '../../../services/db/prisma'
import { adminEmailExclusion, entriesFromLocalDay, entryLocalDay } from './admin-sql'

export type AdminWeekCheckInRow = {
  weekStart: string
  checkIns: number
  written: number
  people: number
  oneDay: number
  twoToThreeDays: number
  fourToFiveDays: number
  sixToSevenDays: number
}

export type AdminReflectionCounts = { written: number; total: number }

export type AdminGapRow = { bucket: string; count: number }

export type AdminEssayCounts = { pinned: number; dismissed: number; released: number }

export type AdminSensitiveSeries =
  | 'dreams'
  | 'memory'
  | 'questions'
  | 'hypotheses'
  | 'claims'
  | 'opportunities'

export type AdminSensitiveRow = {
  series: AdminSensitiveSeries
  key: string
  count: number
  people: number
}

const weekOf = (timestamp: Prisma.Sql): Prisma.Sql =>
  Prisma.sql`to_char(date_trunc('week', ${timestamp})::date, 'YYYY-MM-DD')`

export class AdminEngagementRepository {
  getWeeklyCheckIns = (startDayKey: string): Promise<AdminWeekCheckInRow[]> =>
    prisma.$queryRaw<AdminWeekCheckInRow[]>(Prisma.sql`
      WITH entries AS (
        SELECT m."userId", ${entryLocalDay} AS local_day, (m."reflection" ~ '[^[:space:]]') AS written
        FROM "MoodEntry" m
        JOIN "User" u ON u."id" = m."userId"
        WHERE ${entriesFromLocalDay(startDayKey)} ${adminEmailExclusion()}
      ), person_weeks AS (
        SELECT date_trunc('week', local_day::timestamp)::date AS week_start, "userId",
          COUNT(*) AS check_ins,
          COUNT(*) FILTER (WHERE written) AS written,
          COUNT(DISTINCT local_day) AS days
        FROM entries
        GROUP BY 1, 2
      )
      SELECT to_char(week_start, 'YYYY-MM-DD') AS "weekStart",
        SUM(check_ins)::int AS "checkIns",
        SUM(written)::int AS "written",
        COUNT(*)::int AS "people",
        COUNT(*) FILTER (WHERE days = 1)::int AS "oneDay",
        COUNT(*) FILTER (WHERE days BETWEEN 2 AND 3)::int AS "twoToThreeDays",
        COUNT(*) FILTER (WHERE days BETWEEN 4 AND 5)::int AS "fourToFiveDays",
        COUNT(*) FILTER (WHERE days >= 6)::int AS "sixToSevenDays"
      FROM person_weeks
      GROUP BY week_start
      ORDER BY 1
    `)

  getReflectionCounts = async (startDayKey: string): Promise<AdminReflectionCounts> => {
    const rows = await prisma.$queryRaw<AdminReflectionCounts[]>(Prisma.sql`
      SELECT COUNT(*) FILTER (WHERE m."reflection" ~ '[^[:space:]]')::int AS "written",
        COUNT(*)::int AS "total"
      FROM "MoodEntry" m
      JOIN "User" u ON u."id" = m."userId"
      WHERE ${entriesFromLocalDay(startDayKey)} ${adminEmailExclusion()}
    `)
    return rows[0] ?? { written: 0, total: 0 }
  }

  getCheckInGaps = (startDayKey: string): Promise<AdminGapRow[]> =>
    prisma.$queryRaw<AdminGapRow[]>(Prisma.sql`
      WITH check_in_days AS (
        SELECT DISTINCT m."userId", ${entryLocalDay} AS local_day
        FROM "MoodEntry" m
        JOIN "User" u ON u."id" = m."userId"
        WHERE TRUE ${adminEmailExclusion()}
      ), gaps AS (
        SELECT local_day,
          local_day - LAG(local_day) OVER (PARTITION BY "userId" ORDER BY local_day) AS gap
        FROM check_in_days
      )
      SELECT CASE
          WHEN gap = 1 THEN '1'
          WHEN gap = 2 THEN '2'
          WHEN gap <= 6 THEN '3-6'
          WHEN gap <= 13 THEN '7-13'
          WHEN gap <= 29 THEN '14-29'
          ELSE '30+'
        END AS "bucket",
        COUNT(*)::int AS "count"
      FROM gaps
      WHERE gap >= 1 AND local_day >= ${startDayKey}::date
      GROUP BY 1
    `)

  getEssayCounts = async (start: Date): Promise<AdminEssayCounts> => {
    const rows = await prisma.$queryRaw<AdminEssayCounts[]>(Prisma.sql`
      SELECT COUNT(*) FILTER (WHERE e."pinnedAt" >= ${start})::int AS "pinned",
        COUNT(*) FILTER (WHERE e."dismissedAt" >= ${start})::int AS "dismissed",
        COUNT(*) FILTER (WHERE e."releasedAt" >= ${start})::int AS "released"
      FROM "EssayState" e
      JOIN "User" u ON u."id" = e."userId"
      WHERE TRUE ${adminEmailExclusion()}
    `)
    return rows[0] ?? { pinned: 0, dismissed: 0, released: 0 }
  }

  getSensitiveCounts = (start: Date): Promise<AdminSensitiveRow[]> =>
    prisma.$queryRaw<AdminSensitiveRow[]>(Prisma.sql`
      SELECT 'dreams' AS "series", ${weekOf(Prisma.sql`d."createdAt"`)} AS "key",
        COUNT(*)::int AS "count", COUNT(DISTINCT d."userId")::int AS "people"
      FROM "DreamEntry" d JOIN "User" u ON u."id" = d."userId"
      WHERE d."createdAt" >= ${start} ${adminEmailExclusion()}
      GROUP BY 2
      UNION ALL
      SELECT 'memory', ${weekOf(Prisma.sql`f."createdAt"`)}, COUNT(*)::int, COUNT(DISTINCT f."userId")::int
      FROM "UserMemoryFact" f JOIN "User" u ON u."id" = f."userId"
      WHERE f."createdAt" >= ${start} ${adminEmailExclusion()}
      GROUP BY 2
      UNION ALL
      SELECT 'questions', q."outcome", COUNT(*)::int, COUNT(DISTINCT q."userId")::int
      FROM "QuestionSetResponse" q JOIN "User" u ON u."id" = q."userId"
      WHERE q."createdAt" >= ${start} ${adminEmailExclusion()}
      GROUP BY 2
      UNION ALL
      SELECT 'hypotheses', 'offered', COUNT(*)::int, COUNT(DISTINCT h."userId")::int
      FROM "AwarenessHypothesis" h JOIN "User" u ON u."id" = h."userId"
      WHERE h."createdAt" >= ${start} ${adminEmailExclusion()}
      UNION ALL
      SELECT 'claims', c."verdict", COUNT(*)::int, COUNT(DISTINCT c."userId")::int
      FROM "AwarenessClaim" c JOIN "User" u ON u."id" = c."userId"
      WHERE c."createdAt" >= ${start} ${adminEmailExclusion()}
      GROUP BY 2
      UNION ALL
      SELECT 'opportunities', o."status", COUNT(*)::int, COUNT(DISTINCT o."userId")::int
      FROM "AwarenessOpportunity" o JOIN "User" u ON u."id" = o."userId"
      WHERE o."createdAt" >= ${start} ${adminEmailExclusion()}
      GROUP BY 2
    `)
}
