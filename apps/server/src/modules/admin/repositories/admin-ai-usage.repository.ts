import { Prisma } from '@prisma/client'
import { prisma } from '../../../services/db/prisma'
import { adminEmailExclusion } from './admin-sql'

export type AdminAiCallTotals = { calls: number; failures: number }

export type AdminAiUsageDayRow = {
  day: string
  surface: string
  provider: string
  model: string
  calls: number
  failures: number
  promptTokens: number
  completionTokens: number
  audioSeconds: number
}

export type AdminFallbackDayRow = { day: string; cadence: string; canned: number; total: number }

export type AdminFallbackTotalsRow = { canned: number; total: number }

const AI_ATTEMPTED_INSIGHT = Prisma.sql`(
  (i."cadence" = 'daily' AND i."moodEntryId" IS NOT NULL AND i."templateId" IS NULL)
  OR i."cadence" IN ('weekly', 'horoscope')
)`

const fallbackRows = (start: Date, end: Date | null): Prisma.Sql => Prisma.sql`
  FROM "InsightItem" i
  JOIN "User" u ON u."id" = i."userId"
  WHERE i."createdAt" >= ${start}
    ${end === null ? Prisma.empty : Prisma.sql`AND i."createdAt" < ${end}`}
    AND ${AI_ATTEMPTED_INSIGHT}
    AND u."aiReflectionsEnabled"
    ${adminEmailExclusion()}
`

export class AdminAiUsageRepository {
  getCallTotals = async (sinceDayKey: string): Promise<AdminAiCallTotals> => {
    const rows = await prisma.$queryRaw<AdminAiCallTotals[]>(Prisma.sql`
      SELECT COALESCE(SUM(a."calls"), 0)::int AS "calls",
        COALESCE(SUM(a."failures"), 0)::int AS "failures"
      FROM "AiUsageDay" a
      WHERE a."day" >= ${sinceDayKey}::date
    `)
    return rows[0] ?? { calls: 0, failures: 0 }
  }

  getUsageDays = (sinceDayKey: string): Promise<AdminAiUsageDayRow[]> =>
    prisma.$queryRaw<AdminAiUsageDayRow[]>(Prisma.sql`
      SELECT to_char(a."day", 'YYYY-MM-DD') AS "day", a."surface", a."provider", a."model",
        a."calls", a."failures",
        a."promptTokens"::float8 AS "promptTokens",
        a."completionTokens"::float8 AS "completionTokens",
        a."audioSeconds"::float8 AS "audioSeconds"
      FROM "AiUsageDay" a
      WHERE a."day" >= ${sinceDayKey}::date
      ORDER BY a."day", a."surface", a."provider", a."model"
    `)

  getFirstDayKey = async (): Promise<string | null> => {
    const rows = await prisma.$queryRaw<{ day: string | null }[]>(Prisma.sql`
      SELECT to_char(MIN(a."day"), 'YYYY-MM-DD') AS "day" FROM "AiUsageDay" a
    `)
    return rows[0]?.day ?? null
  }

  getFallbackDays = (start: Date): Promise<AdminFallbackDayRow[]> =>
    prisma.$queryRaw<AdminFallbackDayRow[]>(Prisma.sql`
      SELECT to_char(i."createdAt", 'YYYY-MM-DD') AS "day", i."cadence",
        COUNT(*) FILTER (WHERE i."source" = 'canned')::int AS "canned",
        COUNT(*)::int AS "total"
      ${fallbackRows(start, null)}
      GROUP BY 1, 2
      ORDER BY 1, 2
    `)

  getFallbackTotals = async (start: Date, end: Date | null): Promise<AdminFallbackTotalsRow> => {
    const rows = await prisma.$queryRaw<AdminFallbackTotalsRow[]>(Prisma.sql`
      SELECT COUNT(*) FILTER (WHERE i."source" = 'canned')::int AS "canned",
        COUNT(*)::int AS "total"
      ${fallbackRows(start, end)}
    `)
    return rows[0] ?? { canned: 0, total: 0 }
  }
}
