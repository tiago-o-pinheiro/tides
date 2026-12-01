import { Prisma } from '@prisma/client'
import { prisma } from '../../../services/db/prisma'
import { adminEmailExclusion } from './admin-sql'

export type AdminVersionUsersRow = { platform: string; appVersion: string; users: number }

export type AdminLatestBuildRow = AdminVersionUsersRow & { firstSeenAt: Date; lastSeenAt: Date }

export const UNKNOWN_CLIENT_PLATFORM = 'unknown'

const serverActivePeople = (since: Date): Prisma.Sql => Prisma.sql`
  SELECT DISTINCT s."userId"
  FROM "Session" s
  JOIN "User" u ON u."id" = s."userId"
  WHERE s."lastUsedAt" >= ${since} ${adminEmailExclusion()}
`

const latestSightings = (since: Date): Prisma.Sql => Prisma.sql`
  SELECT DISTINCT ON (c."userId") c."userId", c."platform", c."appVersion"
  FROM "ClientSighting" c
  JOIN active a ON a."userId" = c."userId"
  WHERE c."lastSeenAt" >= ${since}
  ORDER BY c."userId", c."lastSeenAt" DESC, c."appVersion" DESC
`

export class AdminClientsRepository {
  getLatestBuildUsers = (since: Date): Promise<AdminLatestBuildRow[]> =>
    prisma.$queryRaw<AdminLatestBuildRow[]>(Prisma.sql`
      WITH active AS (${serverActivePeople(since)}),
      latest AS (${latestSightings(since)}),
      builds AS (
        SELECT c."platform", c."appVersion",
          MIN(c."firstSeenAt") AS "firstSeenAt", MAX(c."lastSeenAt") AS "lastSeenAt"
        FROM "ClientSighting" c
        JOIN "User" u ON u."id" = c."userId"
        WHERE TRUE ${adminEmailExclusion()}
        GROUP BY c."platform", c."appVersion"
      )
      SELECT l."platform", l."appVersion", COUNT(*)::int AS "users", b."firstSeenAt", b."lastSeenAt"
      FROM latest l
      JOIN builds b ON b."platform" = l."platform" AND b."appVersion" = l."appVersion"
      GROUP BY l."platform", l."appVersion", b."firstSeenAt", b."lastSeenAt"
    `)

  countUnsighted = async (since: Date): Promise<number> => {
    const rows = await prisma.$queryRaw<{ users: number }[]>(Prisma.sql`
      WITH active AS (${serverActivePeople(since)}),
      latest AS (${latestSightings(since)})
      SELECT COUNT(*)::int AS "users"
      FROM active a
      WHERE NOT EXISTS (SELECT 1 FROM latest l WHERE l."userId" = a."userId")
    `)
    return rows[0]?.users ?? 0
  }
}
