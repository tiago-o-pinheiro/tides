import { Prisma } from '@prisma/client'
import { LEGAL_DOCUMENTS_VERSION } from '@tides/models'
import { prisma } from '../../../services/db/prisma'
import { adminEmailExclusion } from './admin-sql'

export type AdminFeatureCounts = {
  accounts: number
  aiReflectionsEnabled: number
  resurfacingEnabled: number
  dreamJournalEnabled: number
  foundingMembers: number
  awarenessGranted: number
  awarenessWithdrawn: number
  awarenessNever: number
  termsAcceptedCurrent: number
  termsDeclined: number
  termsPending: number
}

export type AdminFeatureSplit = 'language' | 'reflectionLens' | 'questionsConsent'

export type AdminFeatureSplitRow = { kind: AdminFeatureSplit; key: string; count: number }

export const QUESTIONS_CONSENT_NEVER_ASKED = 'never-asked'

const EMPTY_COUNTS: AdminFeatureCounts = {
  accounts: 0,
  aiReflectionsEnabled: 0,
  resurfacingEnabled: 0,
  dreamJournalEnabled: 0,
  foundingMembers: 0,
  awarenessGranted: 0,
  awarenessWithdrawn: 0,
  awarenessNever: 0,
  termsAcceptedCurrent: 0,
  termsDeclined: 0,
  termsPending: 0,
}

export class AdminFeaturesRepository {
  getCounts = async (): Promise<AdminFeatureCounts> => {
    const acceptedCurrent = Prisma.sql`u."termsAcceptedVersion" IS NOT DISTINCT FROM ${LEGAL_DOCUMENTS_VERSION}`
    const rows = await prisma.$queryRaw<AdminFeatureCounts[]>(Prisma.sql`
      SELECT COUNT(*)::int AS "accounts",
        COUNT(*) FILTER (WHERE u."aiReflectionsEnabled")::int AS "aiReflectionsEnabled",
        COUNT(*) FILTER (WHERE u."resurfacingEnabled")::int AS "resurfacingEnabled",
        COUNT(*) FILTER (WHERE u."dreamJournalEnabled")::int AS "dreamJournalEnabled",
        COUNT(*) FILTER (WHERE u."foundingMember")::int AS "foundingMembers",
        COUNT(*) FILTER (
          WHERE u."awarenessConsentGrantedAt" IS NOT NULL AND u."awarenessConsentWithdrawnAt" IS NULL
        )::int AS "awarenessGranted",
        COUNT(*) FILTER (WHERE u."awarenessConsentWithdrawnAt" IS NOT NULL)::int AS "awarenessWithdrawn",
        COUNT(*) FILTER (
          WHERE u."awarenessConsentGrantedAt" IS NULL AND u."awarenessConsentWithdrawnAt" IS NULL
        )::int AS "awarenessNever",
        COUNT(*) FILTER (WHERE ${acceptedCurrent})::int AS "termsAcceptedCurrent",
        COUNT(*) FILTER (WHERE NOT (${acceptedCurrent}) AND u."termsDeclinedAt" IS NOT NULL)::int AS "termsDeclined",
        COUNT(*) FILTER (WHERE NOT (${acceptedCurrent}) AND u."termsDeclinedAt" IS NULL)::int AS "termsPending"
      FROM "User" u
      WHERE TRUE ${adminEmailExclusion()}
    `)
    return rows[0] ?? EMPTY_COUNTS
  }

  getSplits = (): Promise<AdminFeatureSplitRow[]> =>
    prisma.$queryRaw<AdminFeatureSplitRow[]>(Prisma.sql`
      SELECT "kind", "key", "count" FROM (
        SELECT 'language' AS "kind", u."language" AS "key", COUNT(*)::int AS "count"
        FROM "User" u WHERE TRUE ${adminEmailExclusion()} GROUP BY 2
        UNION ALL
        SELECT 'reflectionLens', u."reflectionLens", COUNT(*)::int
        FROM "User" u WHERE TRUE ${adminEmailExclusion()} GROUP BY 2
        UNION ALL
        SELECT 'questionsConsent', COALESCE(u."questionsConsentDecision", ${QUESTIONS_CONSENT_NEVER_ASKED}), COUNT(*)::int
        FROM "User" u WHERE TRUE ${adminEmailExclusion()} GROUP BY 2
      ) splits
      ORDER BY "kind", "count" DESC, "key"
    `)
}
