import { Prisma } from '@prisma/client'
import type { Models } from '@tides/models'
import { prisma } from '../../../services/db/prisma'
import { adminEmailExclusion } from './admin-sql'

export type AdminUserRecord = {
  id: string
  email: string
  createdAt: Date
  onboardedAt: Date | null
  lastSignedInAt: Date | null
  lastActiveAt: Date | null
  lastCheckInAt: Date | null
  entriesLast30d: number
  entryCount: number
  sunSign: string | null
  language: string
  build: string | null
}

const orderColumns = {
  lastActive: Prisma.sql`"lastActiveAt"`,
  createdAt: Prisma.sql`"createdAt"`,
  email: Prisma.sql`"email"`,
  entries: Prisma.sql`"entryCount"`,
  lastSignedIn: Prisma.sql`"lastSignedInAt"`,
  lastCheckIn: Prisma.sql`"lastCheckInAt"`,
  entriesLast30d: Prisma.sql`"entriesLast30d"`,
  language: Prisma.sql`"language"`,
  build: Prisma.sql`CASE WHEN "build" ~ '^[0-9]{1,4}[.][0-9]{1,4}[.][0-9]{1,4}$' THEN string_to_array("build", '.')::int[] END`,
}

export class AdminUsersRepository {
  private population = (query: Models.AdminUsersQuery, now: Date): Prisma.Sql => {
    const search = query.search?.trim()
    const searchClause = search
      ? Prisma.sql`AND position(lower(${search}) in lower(u."email")) > 0`
      : Prisma.empty
    const since30d = new Date(now.getTime() - 30 * 86_400_000)
    const since7d = new Date(now.getTime() - 7 * 86_400_000)
    const filterClauses = {
      all: Prisma.empty,
      onboarded: Prisma.sql`AND "onboardedAt" IS NOT NULL`,
      never: Prisma.sql`AND "onboardedAt" IS NULL`,
      quiet: Prisma.sql`AND ("lastActiveAt" < ${since30d} OR ("lastActiveAt" IS NULL AND "createdAt" < ${since30d}))`,
      'no-check-in': Prisma.sql`AND "entryCount" = 0`,
      active: Prisma.sql`AND "lastActiveAt" >= ${since7d}`,
    }
    return Prisma.sql`
      WITH population AS (
        SELECT u.id, u.email, u."createdAt", u."onboardedAt", u."language", u."lastSignedInAt",
          NULLIF(u."natalChart" #>> '{positions,sun,sign}', '') AS "sunSign",
          COALESCE(m.total, 0)::int AS "entryCount",
          COALESCE(m.recent, 0)::int AS "entriesLast30d",
          m.latest AS "lastCheckInAt",
          GREATEST(s.latest, m.latest, u."lastSignedInAt") AS "lastActiveAt",
          c."appVersion" AS "build"
        FROM "User" u
        LEFT JOIN LATERAL (
          SELECT COUNT(*) AS total, MAX("capturedAt") AS latest,
            COUNT(*) FILTER (WHERE "capturedAt" >= ${since30d}) AS recent
          FROM "MoodEntry" WHERE "userId" = u.id
        ) m ON TRUE
        LEFT JOIN LATERAL (
          SELECT MAX("lastUsedAt") AS latest FROM "Session" WHERE "userId" = u.id
        ) s ON TRUE
        LEFT JOIN LATERAL (
          SELECT "appVersion" FROM "ClientSighting" WHERE "userId" = u.id
          ORDER BY "lastSeenAt" DESC, "appVersion" DESC
          LIMIT 1
        ) c ON TRUE
        WHERE TRUE ${adminEmailExclusion()} ${searchClause}
      ), filtered AS (SELECT * FROM population WHERE TRUE ${filterClauses[query.filter ?? 'all']})
    `
  }

  getPage = async (
    query: Models.AdminUsersQuery,
    now: Date,
  ): Promise<{ rows: AdminUserRecord[]; total: number }> => {
    const population = this.population(query, now)
    const order = orderColumns[query.sort ?? 'lastActive']
    const direction = query.direction === 'asc' ? Prisma.sql`ASC` : Prisma.sql`DESC`
    const [rows, counts] = await prisma.$transaction(
      [
        prisma.$queryRaw<AdminUserRecord[]>(Prisma.sql`${population}
        SELECT * FROM filtered ORDER BY ${order} ${direction} NULLS LAST, id ASC
        LIMIT ${query.limit ?? 50} OFFSET ${query.offset ?? 0}`),
        prisma.$queryRaw<Array<{ total: number }>>(Prisma.sql`${population}
        SELECT COUNT(*)::int AS total FROM filtered`),
      ],
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    )
    return { rows, total: counts[0]?.total ?? 0 }
  }
}
