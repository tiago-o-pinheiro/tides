import { Prisma } from '@prisma/client'
import type { Models } from '@tides/models'
import { prisma } from '../../../services/db/prisma'
import { adminEmailExclusion, entryLocalDay } from './admin-sql'

export type AdminGrowthSplitRow = { kind: 'method' | 'language'; key: string; count: number }

export type AdminActivationBucketRow = {
  onboarded: boolean
  entries: number
  days: number
  users: number
}

export type AdminActivationCaps = { entries: number; days: number }

export const SIGN_IN_METHOD_PRECEDENCE: readonly Models.AdminSignInMethod[] = [
  'apple',
  'google',
  'email',
  'unknown',
]

const signupCohort = (start: Date, createdBefore?: Date): Prisma.Sql => Prisma.sql`
  SELECT u."id", u."onboardedAt", u."language",
    CASE
      WHEN u."appleId" IS NOT NULL THEN 'apple'
      WHEN u."googleId" IS NOT NULL THEN 'google'
      WHEN u."passwordHash" IS NOT NULL THEN 'email'
      ELSE 'unknown'
    END AS "method"
  FROM "User" u
  WHERE u."createdAt" >= ${start}
    ${createdBefore === undefined ? Prisma.empty : Prisma.sql`AND u."createdAt" < ${createdBefore}`}
    ${adminEmailExclusion()}
`

export class AdminGrowthRepository {
  getSignupSplits = (start: Date): Promise<AdminGrowthSplitRow[]> =>
    prisma.$queryRaw<AdminGrowthSplitRow[]>(Prisma.sql`
      WITH cohort AS (${signupCohort(start)})
      SELECT 'method' AS "kind", c."method" AS "key", COUNT(*)::int AS "count"
      FROM cohort c GROUP BY c."method"
      UNION ALL
      SELECT 'language', c."language", COUNT(*)::int FROM cohort c GROUP BY c."language"
      ORDER BY 1, 3 DESC, 2
    `)

  getActivationBuckets = (
    start: Date,
    createdBefore: Date,
    caps: AdminActivationCaps,
  ): Promise<AdminActivationBucketRow[]> =>
    prisma.$queryRaw<AdminActivationBucketRow[]>(Prisma.sql`
      WITH cohort AS (${signupCohort(start, createdBefore)}),
      entry_stats AS (
        SELECT m."userId", COUNT(*)::int AS entries, COUNT(DISTINCT ${entryLocalDay})::int AS days
        FROM "MoodEntry" m
        JOIN cohort c ON c."id" = m."userId"
        GROUP BY m."userId"
      )
      SELECT (c."onboardedAt" IS NOT NULL) AS "onboarded",
        LEAST(COALESCE(e.entries, 0), ${caps.entries}::int)::int AS "entries",
        LEAST(COALESCE(e.days, 0), ${caps.days}::int)::int AS "days",
        COUNT(*)::int AS "users"
      FROM cohort c
      LEFT JOIN entry_stats e ON e."userId" = c."id"
      GROUP BY 1, 2, 3
    `)
}
