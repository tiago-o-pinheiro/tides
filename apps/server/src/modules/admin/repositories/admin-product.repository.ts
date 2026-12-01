import { effectiveAstrologyEnabled } from '@tides/astro'
import { Prisma } from '@prisma/client'
import { adminEmails } from '../../../services/auth/config'
import { prisma } from '../../../services/db/prisma'
import { adminEmailExclusion } from './admin-sql'

export type ProductCounts = {
  signupsLast7d: number
  signupsLast30d: number
  activatedCount: number
  writersLast7d: number
  writersLast30d: number
  repeatWritersLast30d: number
  foundingMemberCount: number
  aiReflectionsEnabledCount: number
  resurfacingEnabledCount: number
}

export type AstrologyIntentCounts = { effective: number; incomplete: number }

export class AdminProductRepository {
  getCounts = async (since7d: Date, since30d: Date): Promise<ProductCounts> => {
    const rows = await prisma.$queryRaw<ProductCounts[]>(Prisma.sql`
      WITH entry_counts AS (
        SELECT "userId", COUNT(*) AS total,
          COUNT(*) FILTER (WHERE "capturedAt" >= ${since7d}) AS week_entries,
          COUNT(*) FILTER (WHERE "capturedAt" >= ${since30d}) AS month_entries,
          COUNT(DISTINCT COALESCE("localDayKey", to_char("capturedAt", 'YYYY-MM-DD')))
            FILTER (WHERE "capturedAt" >= ${since30d}) AS month_days
        FROM "MoodEntry" GROUP BY "userId"
      )
      SELECT
        COUNT(*) FILTER (WHERE u."createdAt" >= ${since7d})::int AS "signupsLast7d",
        COUNT(*) FILTER (WHERE u."createdAt" >= ${since30d})::int AS "signupsLast30d",
        COUNT(*) FILTER (WHERE e.total > 0)::int AS "activatedCount",
        COUNT(*) FILTER (WHERE e.week_entries > 0)::int AS "writersLast7d",
        COUNT(*) FILTER (WHERE e.month_entries > 0)::int AS "writersLast30d",
        COUNT(*) FILTER (WHERE e.month_days >= 2)::int AS "repeatWritersLast30d",
        COUNT(*) FILTER (WHERE u."foundingMember")::int AS "foundingMemberCount",
        COUNT(*) FILTER (WHERE u."aiReflectionsEnabled")::int AS "aiReflectionsEnabledCount",
        COUNT(*) FILTER (WHERE u."resurfacingEnabled")::int AS "resurfacingEnabledCount"
      FROM "User" u LEFT JOIN entry_counts e ON e."userId" = u.id
      WHERE TRUE ${adminEmailExclusion()}
    `)
    return (
      rows[0] ?? {
        signupsLast7d: 0,
        signupsLast30d: 0,
        activatedCount: 0,
        writersLast7d: 0,
        writersLast30d: 0,
        repeatWritersLast30d: 0,
        foundingMemberCount: 0,
        aiReflectionsEnabledCount: 0,
        resurfacingEnabledCount: 0,
      }
    )
  }

  countAstrologyIntent = async (now: Date): Promise<AstrologyIntentCounts> => {
    // Keep the exact same completeness rules as /me without returning birth data to admin.
    const candidates = await prisma.user.findMany({
      where: { email: { notIn: Array.from(adminEmails()) }, astrologyEnabled: true },
      select: {
        astrologyEnabled: true,
        birthDate: true,
        birthTime: true,
        birthPlace: true,
        birthPlaceLat: true,
        birthPlaceLng: true,
      },
    })
    const intended = candidates.filter((user) => user.astrologyEnabled)
    const effective = intended.filter((user) => effectiveAstrologyEnabled(user, now)).length
    return { effective, incomplete: intended.length - effective }
  }

  countEffectiveAstrology = async (now: Date): Promise<number> =>
    (await this.countAstrologyIntent(now)).effective
}
