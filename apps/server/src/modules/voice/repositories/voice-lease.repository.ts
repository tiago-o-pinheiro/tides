import { Prisma } from '@prisma/client'
import { EntityRepository } from '../../../core/entity-repository/entity.repository'
import { prisma } from '../../../services/db/prisma'
import { LEASE_TTL_SECONDS } from '../../../services/voice/lease'

export const VoiceLeaseInclude = {} as const

export class VoiceLeaseRepository extends EntityRepository<'voiceLease', typeof VoiceLeaseInclude> {
  constructor() {
    super('voiceLease', VoiceLeaseInclude)
  }

  purgeStale = (): Promise<number> =>
    prisma.$executeRaw(Prisma.sql`
      DELETE FROM "VoiceLease"
      WHERE "day" < (now() AT TIME ZONE 'utc')::date
        AND ("settledAt" IS NOT NULL OR "admittedAt" < now() - make_interval(secs => ${LEASE_TTL_SECONDS}))
    `)
}
