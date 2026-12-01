import { Prisma } from '@prisma/client'
import { prisma } from '../../../services/db/prisma'
import { adminEmailExclusion, entriesFromLocalDay, entryLocalDay } from './admin-sql'

export type AdminCheckInActiveCounts = {
  dau: number
  wau: number
  mau: number
  monthUserDays: number
}

export type AdminStickinessDayRow = { day: string; dau: number; mau: number }

export type AdminRollingWeekCounts = {
  signupsCurrent: number
  signupsPrevious: number
  checkInsCurrent: number
  checkInsPrevious: number
}

export class AdminPulseRepository {
  getCheckInActiveCounts = async (
    todayKey: string,
    monthDays: number,
  ): Promise<AdminCheckInActiveCounts> => {
    const rows = await prisma.$queryRaw<AdminCheckInActiveCounts[]>(Prisma.sql`
      SELECT
        COUNT(DISTINCT m."userId") FILTER (WHERE ${entryLocalDay} >= ${todayKey}::date)::int AS "dau",
        COUNT(DISTINCT m."userId") FILTER (WHERE ${entryLocalDay} >= ${todayKey}::date - 6)::int AS "wau",
        COUNT(DISTINCT m."userId")::int AS "mau",
        COUNT(DISTINCT (m."userId", LEAST(${entryLocalDay}, ${todayKey}::date)))::int AS "monthUserDays"
      FROM "MoodEntry" m
      JOIN "User" u ON u."id" = m."userId"
      WHERE ${entriesFromLocalDay(this.shiftDay(todayKey, -(monthDays - 1)))} ${adminEmailExclusion()}
    `)
    return rows[0] ?? { dau: 0, wau: 0, mau: 0, monthUserDays: 0 }
  }

  getCheckInStickinessDays = (firstDayKey: string, days: number): Promise<AdminStickinessDayRow[]> =>
    prisma.$queryRaw<AdminStickinessDayRow[]>(Prisma.sql`
      WITH days AS (
        SELECT ${firstDayKey}::date + offset_days AS d
        FROM generate_series(0, ${days - 1}::int) AS offset_days
      ), entry_days AS (
        SELECT DISTINCT m."userId", ${entryLocalDay} AS ld
        FROM "MoodEntry" m
        JOIN "User" u ON u."id" = m."userId"
        WHERE ${entriesFromLocalDay(this.shiftDay(firstDayKey, -29))}
          AND ${entryLocalDay} < ${firstDayKey}::date + ${days}::int
          ${adminEmailExclusion()}
      )
      SELECT to_char(days.d, 'YYYY-MM-DD') AS "day",
        COUNT(DISTINCT e."userId") FILTER (WHERE e.ld = days.d)::int AS "dau",
        COUNT(DISTINCT e."userId")::int AS "mau"
      FROM days
      LEFT JOIN entry_days e ON e.ld BETWEEN days.d - 29 AND days.d
      GROUP BY days.d
      ORDER BY days.d
    `)

  getRollingWeekCounts = async (
    weekAgo: Date,
    twoWeeksAgo: Date,
  ): Promise<AdminRollingWeekCounts> => {
    const rows = await prisma.$queryRaw<AdminRollingWeekCounts[]>(Prisma.sql`
      SELECT
        (SELECT COUNT(*) FROM "User" u
          WHERE u."createdAt" >= ${weekAgo} ${adminEmailExclusion()})::int AS "signupsCurrent",
        (SELECT COUNT(*) FROM "User" u
          WHERE u."createdAt" >= ${twoWeeksAgo} AND u."createdAt" < ${weekAgo}
          ${adminEmailExclusion()})::int AS "signupsPrevious",
        (SELECT COUNT(*) FROM "MoodEntry" m JOIN "User" u ON u."id" = m."userId"
          WHERE m."capturedAt" >= ${weekAgo} ${adminEmailExclusion()})::int AS "checkInsCurrent",
        (SELECT COUNT(*) FROM "MoodEntry" m JOIN "User" u ON u."id" = m."userId"
          WHERE m."capturedAt" >= ${twoWeeksAgo} AND m."capturedAt" < ${weekAgo}
          ${adminEmailExclusion()})::int AS "checkInsPrevious"
    `)
    return (
      rows[0] ?? { signupsCurrent: 0, signupsPrevious: 0, checkInsCurrent: 0, checkInsPrevious: 0 }
    )
  }

  private shiftDay = (dayKey: string, days: number): string =>
    new Date(Date.parse(`${dayKey}T00:00:00.000Z`) + days * 86_400_000).toISOString().slice(0, 10)
}
