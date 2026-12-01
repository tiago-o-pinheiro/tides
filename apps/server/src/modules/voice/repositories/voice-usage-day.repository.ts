import { Prisma } from '@prisma/client'
import { EntityRepository } from '../../../core/entity-repository/entity.repository'
import { prisma } from '../../../services/db/prisma'
import { LEASE_TTL_SECONDS } from '../../../services/voice/lease'

export const VoiceUsageDayInclude = {} as const

export class VoiceUsageDayRepository extends EntityRepository<
  'voiceUsageDay',
  typeof VoiceUsageDayInclude
> {
  constructor() {
    super('voiceUsageDay', VoiceUsageDayInclude)
  }

  purgeStale = (): Promise<number> =>
    prisma.$executeRaw(Prisma.sql`
      DELETE FROM "VoiceUsageDay"
      WHERE ("day" < (now() AT TIME ZONE 'utc')::date
          AND ("inFlightSince" IS NULL OR "inFlightSince" <= now() - make_interval(secs => ${LEASE_TTL_SECONDS})))
        OR "day" < (now() AT TIME ZONE 'utc')::date - 1
    `)
}
