import { Prisma } from '@prisma/client'
import { EntityRepository } from '../../../core/entity-repository/entity.repository'
import { prisma } from '../../../services/db/prisma'

export const AiUsageDayInclude = {} as const

export type AiUsageIncrement = {
  dayKey: string
  surface: string
  provider: string
  model: string
  calls: number
  failures: number
  promptTokens: number
  completionTokens: number
  audioSeconds?: number
}

export class AiUsageDayRepository extends EntityRepository<'aiUsageDay', typeof AiUsageDayInclude> {
  constructor() {
    super('aiUsageDay', AiUsageDayInclude)
  }

  increment = (row: AiUsageIncrement): Promise<number> =>
    prisma.$executeRaw(Prisma.sql`
      INSERT INTO "AiUsageDay" (
        "day", "surface", "provider", "model", "calls", "failures",
        "promptTokens", "completionTokens", "audioSeconds", "updatedAt"
      )
      VALUES (
        ${row.dayKey}::date, ${row.surface}, ${row.provider}, ${row.model}, ${row.calls},
        ${row.failures}, ${row.promptTokens}, ${row.completionTokens}, ${row.audioSeconds ?? 0}, CURRENT_TIMESTAMP
      )
      ON CONFLICT ("day", "surface", "provider", "model") DO UPDATE SET
        "calls" = "AiUsageDay"."calls" + EXCLUDED."calls",
        "failures" = "AiUsageDay"."failures" + EXCLUDED."failures",
        "promptTokens" = "AiUsageDay"."promptTokens" + EXCLUDED."promptTokens",
        "completionTokens" = "AiUsageDay"."completionTokens" + EXCLUDED."completionTokens",
        "audioSeconds" = "AiUsageDay"."audioSeconds" + EXCLUDED."audioSeconds",
        "updatedAt" = CURRENT_TIMESTAMP
    `)
}
