import { Prisma } from '@prisma/client'
import { prisma } from '../../../services/db/prisma'
import {
  ADMISSION_ATTEMPTS,
  ADMISSION_LOCK_KEY,
  LEASE_TTL_SECONDS,
  LOCK_TIMEOUT_MS,
} from '../../../services/voice/lease'

export type AdmissionOutcome = 'admitted' | 'person-busy' | 'server-busy' | 'personal-cap' | 'global-cap'

export type AdmissionResult = { outcome: AdmissionOutcome; day: string; leaseId: string | null }

export type SettlementResult = { applied: boolean; globalMissing: boolean }

type Row = { seconds: number }

class AdmissionRowVanished extends Error {
  constructor() {
    super('voice ledger row vanished during admission')
    this.name = 'AdmissionRowVanished'
  }
}

const setLockTimeout = (tx: Prisma.TransactionClient): Promise<number> =>
  tx.$executeRaw(Prisma.raw(`SET LOCAL lock_timeout = '${LOCK_TIMEOUT_MS}ms'`))

type AdmissionClock = { instant: Date; day: string }

const admissionClock = async (tx: Prisma.TransactionClient): Promise<AdmissionClock> => {
  const rows = await tx.$queryRaw<Array<{ instant: Date; day: string }>>(Prisma.sql`
    SELECT "t" AS "instant", (("t" AT TIME ZONE 'utc')::date)::text AS "day"
    FROM (SELECT clock_timestamp() AS "t") AS "c"
  `)
  const row = rows[0]
  if (row === undefined) throw new AdmissionRowVanished()
  return row
}

const lockGlobal = async (tx: Prisma.TransactionClient, day: string): Promise<Row | null> => {
  const rows = await tx.$queryRaw<Row[]>(Prisma.sql`
    SELECT "seconds" FROM "VoiceGlobalDay" WHERE "day" = ${day}::date FOR UPDATE
  `)
  return rows[0] ?? null
}

const lockPersonal = async (tx: Prisma.TransactionClient, userId: string, day: string): Promise<Row | null> => {
  const rows = await tx.$queryRaw<Row[]>(Prisma.sql`
    SELECT "seconds" FROM "VoiceUsageDay" WHERE "userId" = ${userId} AND "day" = ${day}::date FOR UPDATE
  `)
  return rows[0] ?? null
}

const ensureRows = async (tx: Prisma.TransactionClient, userId: string, day: string): Promise<void> => {
  await tx.$executeRaw(Prisma.sql`
    INSERT INTO "VoiceGlobalDay" ("day", "seconds", "updatedAt")
    VALUES (${day}::date, 0, CURRENT_TIMESTAMP)
    ON CONFLICT ("day") DO NOTHING
  `)
  await tx.$executeRaw(Prisma.sql`
    INSERT INTO "VoiceUsageDay" ("userId", "day", "seconds", "updatedAt")
    VALUES (${userId}, ${day}::date, 0, CURRENT_TIMESTAMP)
    ON CONFLICT ("userId", "day") DO NOTHING
  `)
}

const personHasLiveLease = async (tx: Prisma.TransactionClient, userId: string, instant: Date): Promise<boolean> => {
  const rows = await tx.$queryRaw<Array<{ busy: boolean }>>(Prisma.sql`
    SELECT EXISTS (
      SELECT 1 FROM "VoiceUsageDay"
      WHERE "userId" = ${userId}
        AND "inFlightSince" > ${instant}::timestamptz - make_interval(secs => ${LEASE_TTL_SECONDS})
    ) AS "busy"
  `)
  return rows[0]?.busy === true
}

const liveLeaseCount = async (tx: Prisma.TransactionClient, instant: Date): Promise<number> => {
  const rows = await tx.$queryRaw<Array<{ live: number }>>(Prisma.sql`
    SELECT count(*)::int AS "live" FROM "VoiceLease"
    WHERE "settledAt" IS NULL AND "admittedAt" > ${instant}::timestamptz - make_interval(secs => ${LEASE_TTL_SECONDS})
  `)
  return rows[0]?.live ?? 0
}

export class VoiceLedgerRepository {
  admit = async (
    userId: string,
    seconds: number,
    personalCap: number,
    globalCap: number,
    maxConcurrent: number,
  ): Promise<AdmissionResult> => {
    let lastDay = ''
    for (let attempt = 0; attempt < ADMISSION_ATTEMPTS; attempt += 1) {
      try {
        return await prisma.$transaction(async (tx): Promise<AdmissionResult> => {
          await setLockTimeout(tx)
          await tx.$queryRaw(Prisma.sql`SELECT pg_advisory_xact_lock(${ADMISSION_LOCK_KEY}::bigint)::text AS "locked"`)
          const { instant, day } = await admissionClock(tx)
          lastDay = day
          await ensureRows(tx, userId, day)
          const everyone = await lockGlobal(tx, day)
          if (everyone === null) throw new AdmissionRowVanished()
          const person = await lockPersonal(tx, userId, day)
          if (person === null) throw new AdmissionRowVanished()
          const refuse = (outcome: AdmissionOutcome): AdmissionResult => ({ outcome, day, leaseId: null })
          if (await personHasLiveLease(tx, userId, instant)) return refuse('person-busy')
          if ((await liveLeaseCount(tx, instant)) >= maxConcurrent) return refuse('server-busy')
          if (person.seconds + seconds > personalCap) return refuse('personal-cap')
          if (everyone.seconds + seconds > globalCap) return refuse('global-cap')
          const globalUpdated = await tx.$executeRaw(Prisma.sql`
            UPDATE "VoiceGlobalDay"
            SET "seconds" = "seconds" + ${seconds}, "updatedAt" = CURRENT_TIMESTAMP
            WHERE "day" = ${day}::date
          `)
          if (globalUpdated !== 1) throw new AdmissionRowVanished()
          const personalUpdated = await tx.$executeRaw(Prisma.sql`
            UPDATE "VoiceUsageDay"
            SET "seconds" = "seconds" + ${seconds}, "inFlightSince" = ${instant}::timestamptz, "updatedAt" = CURRENT_TIMESTAMP
            WHERE "userId" = ${userId} AND "day" = ${day}::date
          `)
          if (personalUpdated !== 1) throw new AdmissionRowVanished()
          const lease = await tx.$queryRaw<Array<{ id: string }>>(Prisma.sql`
            INSERT INTO "VoiceLease" ("day", "reservedSeconds", "admittedAt")
            VALUES (${day}::date, ${seconds}, ${instant}::timestamptz) RETURNING "id"::text AS "id"
          `)
          const leaseId = lease[0]?.id
          if (leaseId === undefined) throw new AdmissionRowVanished()
          return { outcome: 'admitted', day, leaseId }
        })
      } catch (error) {
        if (!(error instanceof AdmissionRowVanished)) throw error
      }
    }
    return { outcome: 'server-busy', day: lastDay, leaseId: null }
  }

  settle = async (leaseId: string, userId: string, deltaSeconds: number): Promise<SettlementResult> =>
    prisma.$transaction(async (tx): Promise<SettlementResult> => {
      await setLockTimeout(tx)
      const leases = await tx.$queryRaw<Array<{ day: string; admittedAt: Date }>>(Prisma.sql`
        UPDATE "VoiceLease" SET "settledAt" = clock_timestamp()
        WHERE "id" = ${leaseId}::uuid AND "settledAt" IS NULL
        RETURNING "day"::text AS "day", "admittedAt"
      `)
      const lease = leases[0]
      if (lease === undefined) return { applied: false, globalMissing: false }
      const everyone = await lockGlobal(tx, lease.day)
      if (everyone !== null) {
        await tx.$executeRaw(Prisma.sql`
          UPDATE "VoiceGlobalDay"
          SET "seconds" = GREATEST("seconds" + ${deltaSeconds}, 0), "updatedAt" = CURRENT_TIMESTAMP
          WHERE "day" = ${lease.day}::date
        `)
      }
      const person = await lockPersonal(tx, userId, lease.day)
      if (person !== null) {
        await tx.$executeRaw(Prisma.sql`
          UPDATE "VoiceUsageDay"
          SET "seconds" = GREATEST("seconds" + ${deltaSeconds}, 0),
            "inFlightSince" = CASE WHEN "inFlightSince" <= ${lease.admittedAt} THEN NULL ELSE "inFlightSince" END,
            "updatedAt" = CURRENT_TIMESTAMP
          WHERE "userId" = ${userId} AND "day" = ${lease.day}::date
        `)
      }
      return { applied: true, globalMissing: everyone === null }
    })
}
