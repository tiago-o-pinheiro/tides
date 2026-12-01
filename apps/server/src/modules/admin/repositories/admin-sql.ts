import { Prisma } from '@prisma/client'
import { adminEmails } from '../../../services/auth/config'

export const adminEmailExclusion = (): Prisma.Sql => {
  const excluded = Array.from(adminEmails())
  if (excluded.length === 0) return Prisma.empty
  return Prisma.sql`AND u."email" NOT IN (${Prisma.join(excluded)})`
}

export const entryLocalDay = Prisma.sql`COALESCE(m."localDayKey"::date, m."capturedAt"::date)`

export const entryHoldsAMood = Prisma.sql`(COALESCE(m."moodSlot" BETWEEN 0 AND 4, false) OR m."descriptor" ~ '[^[:space:]]')`

export const entriesFromLocalDay = (startDayKey: string): Prisma.Sql => Prisma.sql`
  m."capturedAt" >= ${startDayKey}::date - 2 AND ${entryLocalDay} >= ${startDayKey}::date
`
