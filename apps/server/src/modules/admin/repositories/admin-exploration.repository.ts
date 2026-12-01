import { effectiveAstrologyEnabled, isFullNatalChart } from '@tides/astro'
import { Prisma } from '@prisma/client'
import { adminEmails } from '../../../services/auth/config'
import { prisma } from '../../../services/db/prisma'
import type {
  ExplorationAggregate,
  ExplorationOptions,
  ExplorationProductAggregate,
  ExplorationSignMember,
} from '../types/admin-exploration.types'
import {
  explorationMoodDictionary,
  explorationPeriods,
  explorationUserFilter,
} from './admin-exploration-sql'

export class AdminExplorationRepository {
  getEligibleSigns = async (
    language: ExplorationOptions['language'],
    now: Date,
  ): Promise<ExplorationSignMember[]> => {
    const candidates = await prisma.user.findMany({
      where: {
        email: { notIn: Array.from(adminEmails()) },
        astrologyEnabled: true,
        ...(language === 'all' ? {} : { language }),
      },
      select: {
        id: true,
        astrologyEnabled: true,
        birthDate: true,
        birthTime: true,
        birthPlace: true,
        birthPlaceLat: true,
        birthPlaceLng: true,
        natalChart: true,
      },
    })
    return candidates.flatMap((user) => {
      if (!effectiveAstrologyEnabled(user, now) || !isFullNatalChart(user.natalChart)) return []
      return [{ id: user.id, sign: user.natalChart.positions.sun.sign.toLowerCase() }]
    })
  }

  getAggregates = (
    options: ExplorationOptions,
    signs: ExplorationSignMember[],
  ): Promise<ExplorationAggregate[]> => {
    const selectedPeriod =
      options.basis === 'people' ? Prisma.sql`WHERE period_rank = 1` : Prisma.empty
    const selectedDay = options.basis === 'people' ? Prisma.sql`AND day_rank = 1` : Prisma.empty
    return prisma.$queryRaw<ExplorationAggregate[]>(Prisma.sql`
      WITH ${explorationPeriods(options)},
      eligible_signs AS (
        SELECT * FROM jsonb_to_recordset(${JSON.stringify(signs)}::jsonb) AS s(id text, sign text)
      ), dictionary AS (
        SELECT * FROM jsonb_to_recordset(${JSON.stringify(explorationMoodDictionary)}::jsonb) AS d(word text, slot int)
      ), observations AS (
        SELECT m.id, m."userId", m."capturedAt", m."createdAt", p.period,
          to_char(m."capturedAt", 'YYYY-MM-DD') AS date,
          COALESCE(s.sign, 'unknown') AS sign,
          CASE WHEN m."moodSlot" BETWEEN 0 AND 4 THEN m."moodSlot" ELSE d.slot END AS mood
        FROM "MoodEntry" m
        JOIN "User" u ON u.id = m."userId"
        JOIN periods p ON m."capturedAt" >= p.start_at AND m."capturedAt" < p.end_at
        LEFT JOIN eligible_signs s ON s.id = u.id
        LEFT JOIN dictionary d ON d.word = regexp_replace(m.descriptor, '^[[:space:]]+|[[:space:]]+$', '', 'g')
        ${explorationUserFilter(options.language)}
      ), ranked AS (
        SELECT *, ROW_NUMBER() OVER (PARTITION BY period, "userId" ORDER BY "capturedAt" DESC, "createdAt" DESC, id DESC) AS period_rank,
          ROW_NUMBER() OVER (PARTITION BY date, "userId" ORDER BY "capturedAt" DESC, "createdAt" DESC, id DESC) AS day_rank
        FROM observations
      ), selected AS (SELECT * FROM ranked ${selectedPeriod}),
      daily AS (SELECT * FROM ranked WHERE period = 'current' ${selectedDay})
      SELECT 'total'::text AS kind, period, NULL::text AS date, NULL::text AS sign, NULL::int AS mood,
        COUNT(*)::int AS observations, COUNT(DISTINCT "userId")::int AS users
      FROM selected GROUP BY period
      UNION ALL SELECT 'mood', period, NULL, NULL, mood, COUNT(*)::int, COUNT(DISTINCT "userId")::int
        FROM selected GROUP BY period, mood
      UNION ALL SELECT 'sign', period, NULL, sign, NULL, COUNT(*)::int, COUNT(DISTINCT "userId")::int
        FROM selected GROUP BY period, sign
      UNION ALL SELECT 'cross', period, NULL, sign, mood, COUNT(*)::int, COUNT(DISTINCT "userId")::int
        FROM selected GROUP BY period, sign, mood
      UNION ALL SELECT 'day', period, date, NULL, NULL, COUNT(*)::int, COUNT(DISTINCT "userId")::int
        FROM daily GROUP BY period, date
      UNION ALL SELECT 'day-mood', period, date, NULL, mood, COUNT(*)::int, COUNT(DISTINCT "userId")::int
        FROM daily GROUP BY period, date, mood
    `)
  }

  getProductAggregates = (options: ExplorationOptions): Promise<ExplorationProductAggregate[]> =>
    prisma.$queryRaw<ExplorationProductAggregate[]>(Prisma.sql`
      WITH ${explorationPeriods(options)}, users AS (
        SELECT u.id, u."createdAt", u."onboardedAt", MIN(m."capturedAt") AS first_entry
        FROM "User" u LEFT JOIN "MoodEntry" m ON m."userId" = u.id
        ${explorationUserFilter(options.language)}
        GROUP BY u.id
      )
      SELECT p.period,
        COUNT(*) FILTER (WHERE u.first_entry >= p.start_at AND u.first_entry < p.end_at)::int AS "firstTimeWriters",
        COUNT(*) FILTER (WHERE u.first_entry < p.start_at AND EXISTS (
          SELECT 1 FROM "MoodEntry" m WHERE m."userId" = u.id AND m."capturedAt" >= p.start_at AND m."capturedAt" < p.end_at
        ))::int AS "returningWriters",
        COUNT(*) FILTER (WHERE u."createdAt" >= p.start_at AND u."createdAt" < p.end_at)::int AS "signedUp",
        COUNT(*) FILTER (WHERE u."createdAt" >= p.start_at AND u."createdAt" < p.end_at AND u."onboardedAt" < p.end_at)::int AS "onboarded",
        COUNT(*) FILTER (WHERE u."createdAt" >= p.start_at AND u."createdAt" < p.end_at AND u.first_entry < p.end_at)::int AS "firstCheckIn",
        (percentile_cont(0.5) WITHIN GROUP (ORDER BY EXTRACT(EPOCH FROM (u.first_entry - u."createdAt")) / 3600)
          FILTER (WHERE u."createdAt" >= p.start_at AND u."createdAt" < p.end_at
            AND u.first_entry >= u."createdAt" AND u.first_entry < p.end_at))::float8 AS "medianHoursToFirstCheckIn"
      FROM periods p LEFT JOIN users u ON TRUE GROUP BY p.period
    `)
}
