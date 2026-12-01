import { Prisma } from '@prisma/client'
import { EntityRepository } from '../../../core/entity-repository/entity.repository'
import { prisma } from '../../../services/db/prisma'

export const VoiceGlobalDayInclude = {} as const

export class VoiceGlobalDayRepository extends EntityRepository<'voiceGlobalDay', typeof VoiceGlobalDayInclude> {
  constructor() {
    super('voiceGlobalDay', VoiceGlobalDayInclude)
  }

  purgeStale = (): Promise<number> =>
    prisma.$executeRaw(Prisma.sql`DELETE FROM "VoiceGlobalDay" WHERE "day" < (now() AT TIME ZONE 'utc')::date`)
}
