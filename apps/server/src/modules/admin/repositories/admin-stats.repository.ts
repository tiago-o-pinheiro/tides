import { Prisma } from '@prisma/client'
import { adminEmails } from '../../../services/auth/config'
import { prisma } from '../../../services/db/prisma'
import { holdsMoodWord } from '../../mood-entry/use-cases/_has-mood'
import { adminEmailExclusion, entryHoldsAMood } from './admin-sql'

export type AdminUserOverviewCounts = {
  total: number
  onboarded: number
  withBirthData: number
}

export type AdminEntryOverviewCounts = {
  total: number
  last7d: number
  last30d: number
}

export type AdminActiveUserCounts = {
  dau: number
  wau: number
  mau: number
}

export type AdminLanguageCountRow = {
  language: string
  count: number
}

export type AdminSeriesPoint = {
  date: string
  count: number
}

export type AdminIntensityCountRow = {
  intensity: number
  count: number
}

export type AdminDescriptorCountRow = {
  descriptor: string
  count: number
}

export type AdminTrendRow = {
  date: string
  avgIntensity: number
  count: number
}

export type AdminRetentionCohortCounts = {
  cohortWeek: string
  size: number
  day2Eligible: number
  day2Retained: number
  day7Eligible: number
  day7Retained: number
  day30Eligible: number
  day30Retained: number
}

export type AdminUserListRecord = {
  id: string
  email: string
  createdAt: Date
  onboardedAt: Date | null
  lastActiveAt: Date | null
  entryCount: number
  sunSign: string | null
  language: string
}

export type AdminSignCountRow = {
  sign: string | null
  count: number
}

export type AdminZodiacCounts = {
  total: number
  withBirthTime: number
  tierFull: number
  tierHalf: number
}

export class AdminStatsRepository {
  private excludedEmails = (): string[] => Array.from(adminEmails())

  private userWhere = (): Prisma.UserWhereInput => ({
    email: { notIn: this.excludedEmails() },
  })

  private entryWhere = (): Prisma.MoodEntryWhereInput => ({
    user: { email: { notIn: this.excludedEmails() } },
  })

  getUserOverviewCounts = async (): Promise<AdminUserOverviewCounts> => {
    const where = this.userWhere()
    const [total, onboarded, withBirthData] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.count({ where: { ...where, onboardedAt: { not: null } } }),
      prisma.user.count({ where: { ...where, birthDate: { not: null } } }),
    ])
    return { total, onboarded, withBirthData }
  }

  countUsers = (): Promise<number> => prisma.user.count({ where: this.userWhere() })

  getEntryOverviewCounts = async (
    since7d: Date,
    since30d: Date,
  ): Promise<AdminEntryOverviewCounts> => {
    const where = this.entryWhere()
    const [total, last7d, last30d] = await Promise.all([
      prisma.moodEntry.count({ where }),
      prisma.moodEntry.count({ where: { ...where, capturedAt: { gte: since7d } } }),
      prisma.moodEntry.count({ where: { ...where, capturedAt: { gte: since30d } } }),
    ])
    return { total, last7d, last30d }
  }

  getActiveUserCounts = async (
    sinceDay: Date,
    sinceWeek: Date,
    sinceMonth: Date,
  ): Promise<AdminActiveUserCounts> => {
    const rows = await prisma.$queryRaw<AdminActiveUserCounts[]>(Prisma.sql`
      SELECT
        COUNT(DISTINCT s."userId") FILTER (WHERE s."lastUsedAt" >= ${sinceDay})::int AS "dau",
        COUNT(DISTINCT s."userId") FILTER (WHERE s."lastUsedAt" >= ${sinceWeek})::int AS "wau",
        COUNT(DISTINCT s."userId") FILTER (WHERE s."lastUsedAt" >= ${sinceMonth})::int AS "mau"
      FROM "Session" s
      JOIN "User" u ON u."id" = s."userId"
      WHERE s."lastUsedAt" >= ${sinceMonth} ${adminEmailExclusion()}
    `)
    return rows[0] ?? { dau: 0, wau: 0, mau: 0 }
  }

  getLanguageSplit = async (): Promise<AdminLanguageCountRow[]> => {
    const groups = await prisma.user.groupBy({
      by: ['language'],
      where: this.userWhere(),
      _count: { _all: true },
      orderBy: { _count: { language: 'desc' } },
    })
    return groups.map((group) => ({ language: group.language, count: group._count._all }))
  }

  getSignupSeries = (cutoff: Date): Promise<AdminSeriesPoint[]> =>
    prisma.$queryRaw<AdminSeriesPoint[]>(Prisma.sql`
      SELECT to_char(u."createdAt", 'YYYY-MM-DD') AS "date", COUNT(*)::int AS "count"
      FROM "User" u
      WHERE u."createdAt" >= ${cutoff} ${adminEmailExclusion()}
      GROUP BY 1
      ORDER BY 1
    `)

  getEntrySeries = (cutoff: Date): Promise<AdminSeriesPoint[]> =>
    prisma.$queryRaw<AdminSeriesPoint[]>(Prisma.sql`
      SELECT
        COALESCE(m."localDayKey", to_char(m."capturedAt", 'YYYY-MM-DD')) AS "date",
        COUNT(*)::int AS "count"
      FROM "MoodEntry" m
      JOIN "User" u ON u."id" = m."userId"
      WHERE m."capturedAt" >= ${cutoff} ${adminEmailExclusion()}
      GROUP BY 1
      ORDER BY 1
    `)

  getIntensityAverage = async (): Promise<number | null> => {
    const rows = await prisma.$queryRaw<{ avgIntensity: number | null }[]>(Prisma.sql`
      SELECT AVG(m."intensity")::float8 AS "avgIntensity"
      FROM "MoodEntry" m
      JOIN "User" u ON u."id" = m."userId"
      WHERE ${entryHoldsAMood} ${adminEmailExclusion()}
    `)
    return rows[0]?.avgIntensity ?? null
  }

  getIntensityHistogram = (min: number, max: number): Promise<AdminIntensityCountRow[]> =>
    prisma.$queryRaw<AdminIntensityCountRow[]>(Prisma.sql`
      SELECT m."intensity" AS "intensity", COUNT(*)::int AS "count"
      FROM "MoodEntry" m
      JOIN "User" u ON u."id" = m."userId"
      WHERE m."intensity" BETWEEN ${min} AND ${max} AND ${entryHoldsAMood} ${adminEmailExclusion()}
      GROUP BY m."intensity"
    `)

  getDescriptorCounts = async (): Promise<AdminDescriptorCountRow[]> => {
    const groups = await prisma.moodEntry.groupBy({
      by: ['descriptor'],
      where: this.entryWhere(),
      _count: { _all: true },
    })
    return groups
      .filter((group) => holdsMoodWord(group.descriptor))
      .map((group) => ({ descriptor: group.descriptor, count: group._count._all }))
  }

  getIntensityTrend = (cutoff: Date): Promise<AdminTrendRow[]> =>
    prisma.$queryRaw<AdminTrendRow[]>(Prisma.sql`
      SELECT
        COALESCE(m."localDayKey", to_char(m."capturedAt", 'YYYY-MM-DD')) AS "date",
        AVG(m."intensity") FILTER (WHERE ${entryHoldsAMood})::float8 AS "avgIntensity",
        COUNT(*)::int AS "count"
      FROM "MoodEntry" m
      JOIN "User" u ON u."id" = m."userId"
      WHERE m."capturedAt" >= ${cutoff} ${adminEmailExclusion()}
      GROUP BY 1
      HAVING COUNT(*) FILTER (WHERE ${entryHoldsAMood}) > 0
      ORDER BY 1
    `)

  getRetentionCohorts = (now: Date): Promise<AdminRetentionCohortCounts[]> =>
    prisma.$queryRaw<AdminRetentionCohortCounts[]>(Prisma.sql`
      WITH user_days AS (
        SELECT u.id, u."createdAt",
          (u."createdAt")::date AS signup_day,
          (${now}::timestamp)::date AS today
        FROM "User" u WHERE TRUE ${adminEmailExclusion()}
      ), user_returns AS (
        SELECT u.*, COALESCE(BOOL_OR(
          COALESCE(m."localDayKey", to_char(m."capturedAt", 'YYYY-MM-DD')) = to_char(signup_day + 2, 'YYYY-MM-DD')
        ), false) AS d2,
        COALESCE(BOOL_OR(
          COALESCE(m."localDayKey", to_char(m."capturedAt", 'YYYY-MM-DD')) = to_char(signup_day + 7, 'YYYY-MM-DD')
        ), false) AS d7,
        COALESCE(BOOL_OR(
          COALESCE(m."localDayKey", to_char(m."capturedAt", 'YYYY-MM-DD')) = to_char(signup_day + 30, 'YYYY-MM-DD')
        ), false) AS d30
        FROM user_days u LEFT JOIN "MoodEntry" m ON m."userId" = u.id
        GROUP BY u.id, u."createdAt", signup_day, today
      )
      SELECT to_char("createdAt", 'IYYY-"W"IW') AS "cohortWeek",
        COUNT(*)::int AS size,
        COUNT(*) FILTER (WHERE signup_day + 2 < today)::int AS "day2Eligible",
        COUNT(*) FILTER (WHERE signup_day + 2 < today AND d2)::int AS "day2Retained",
        COUNT(*) FILTER (WHERE signup_day + 7 < today)::int AS "day7Eligible",
        COUNT(*) FILTER (WHERE signup_day + 7 < today AND d7)::int AS "day7Retained",
        COUNT(*) FILTER (WHERE signup_day + 30 < today)::int AS "day30Eligible",
        COUNT(*) FILTER (WHERE signup_day + 30 < today AND d30)::int AS "day30Retained"
      FROM user_returns GROUP BY 1 ORDER BY 1
    `)

  getUserRows = (limit: number, offset: number): Promise<AdminUserListRecord[]> =>
    prisma.$queryRaw<AdminUserListRecord[]>(Prisma.sql`
      SELECT
        u."id",
        u."email",
        u."createdAt",
        u."onboardedAt",
        u."language",
        NULLIF(u."natalChart" #>> '{positions,sun,sign}', '') AS "sunSign",
        (SELECT COUNT(*) FROM "MoodEntry" m WHERE m."userId" = u."id")::int AS "entryCount",
        GREATEST(
          (SELECT MAX(s."lastUsedAt") FROM "Session" s WHERE s."userId" = u."id"),
          (SELECT MAX(m."capturedAt") FROM "MoodEntry" m WHERE m."userId" = u."id")
        ) AS "lastActiveAt"
      FROM "User" u
      WHERE TRUE ${adminEmailExclusion()}
      ORDER BY "lastActiveAt" DESC NULLS LAST, u."createdAt" DESC, u."id"
      LIMIT ${limit} OFFSET ${offset}
    `)

  getSignDistribution = (): Promise<AdminSignCountRow[]> =>
    prisma.$queryRaw<AdminSignCountRow[]>(Prisma.sql`
      SELECT
        NULLIF(u."natalChart" #>> '{positions,sun,sign}', '') AS "sign",
        COUNT(*)::int AS "count"
      FROM "User" u
      WHERE TRUE ${adminEmailExclusion()}
      GROUP BY 1
      ORDER BY 2 DESC
    `)

  getZodiacCounts = async (): Promise<AdminZodiacCounts> => {
    const rows = await prisma.$queryRaw<AdminZodiacCounts[]>(Prisma.sql`
      SELECT
        COUNT(*)::int AS "total",
        COUNT(*) FILTER (WHERE u."birthTime" IS NOT NULL)::int AS "withBirthTime",
        COUNT(*) FILTER (WHERE NULLIF(u."natalChart" #>> '{tier}', '') = 'full')::int AS "tierFull",
        COUNT(*) FILTER (WHERE NULLIF(u."natalChart" #>> '{tier}', '') = 'half')::int AS "tierHalf"
      FROM "User" u
      WHERE TRUE ${adminEmailExclusion()}
    `)
    return rows[0] ?? { total: 0, withBirthTime: 0, tierFull: 0, tierHalf: 0 }
  }
}
