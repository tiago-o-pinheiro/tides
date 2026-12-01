import { Prisma } from '@prisma/client'
import { EntityRepository } from '../../../core/entity-repository/entity.repository'
import { prisma } from '../../../services/db/prisma'
import { adminEmailExclusion } from './admin-sql'

export const MetricDayInclude = {} as const

const MS_PER_DAY = 86_400_000

export type MetricDaySnapshot = {
  serverDau: number
  serverWau: number
  serverMau: number
}

export type MetricDayRow = MetricDaySnapshot & { day: string }

export class MetricDayRepository extends EntityRepository<'metricDay', typeof MetricDayInclude> {
  constructor() {
    super('metricDay', MetricDayInclude)
  }

  snapshotServerActivity = async (now: Date): Promise<MetricDaySnapshot> => {
    const since = (days: number): Date => new Date(now.getTime() - days * MS_PER_DAY)
    const rows = await prisma.$queryRaw<MetricDaySnapshot[]>(Prisma.sql`
      INSERT INTO "MetricDay" ("day", "serverDau", "serverWau", "serverMau", "updatedAt")
      SELECT
        ${now.toISOString().slice(0, 10)}::date,
        COUNT(DISTINCT s."userId") FILTER (WHERE s."lastUsedAt" >= ${since(1)})::int,
        COUNT(DISTINCT s."userId") FILTER (WHERE s."lastUsedAt" >= ${since(7)})::int,
        COUNT(DISTINCT s."userId")::int,
        CURRENT_TIMESTAMP
      FROM "Session" s
      JOIN "User" u ON u."id" = s."userId"
      WHERE s."lastUsedAt" >= ${since(30)} ${adminEmailExclusion()}
      ON CONFLICT ("day") DO UPDATE SET
        "serverDau" = EXCLUDED."serverDau",
        "serverWau" = EXCLUDED."serverWau",
        "serverMau" = EXCLUDED."serverMau",
        "updatedAt" = CURRENT_TIMESTAMP
      RETURNING "serverDau", "serverWau", "serverMau"
    `)
    return rows[0] ?? { serverDau: 0, serverWau: 0, serverMau: 0 }
  }

  getFirstDayKey = async (): Promise<string | null> => {
    const rows = await prisma.$queryRaw<{ day: string | null }[]>(Prisma.sql`
      SELECT to_char(MIN(d."day"), 'YYYY-MM-DD') AS "day" FROM "MetricDay" d
    `)
    return rows[0]?.day ?? null
  }

  getSeries = (sinceDayKey: string): Promise<MetricDayRow[]> =>
    prisma.$queryRaw<MetricDayRow[]>(Prisma.sql`
      SELECT to_char(d."day", 'YYYY-MM-DD') AS "day", d."serverDau", d."serverWau", d."serverMau"
      FROM "MetricDay" d
      WHERE d."day" >= ${sinceDayKey}::date
      ORDER BY d."day"
    `)
}
