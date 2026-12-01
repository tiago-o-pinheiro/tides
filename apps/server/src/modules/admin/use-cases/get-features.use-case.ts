import { LEGAL_DOCUMENTS_VERSION, type Models } from '@tides/models'
import {
  AdminFeaturesRepository,
  QUESTIONS_CONSENT_NEVER_ASKED,
  type AdminFeatureSplit,
  type AdminFeatureSplitRow,
} from '../repositories/admin-features.repository'
import { AdminProductRepository } from '../repositories/admin-product.repository'
import { suppressBelowMinimumPeople } from './_admin-suppression'

const QUESTIONS_CONSENT_ORDER = ['granted', 'refused', QUESTIONS_CONSENT_NEVER_ASKED]

const suppressedPeople = (people: number): Models.AdminSuppressibleCount =>
  suppressBelowMinimumPeople(people, people)

const splitOf = (rows: readonly AdminFeatureSplitRow[], kind: AdminFeatureSplit): Models.AdminKeyCount[] =>
  rows.filter((row) => row.kind === kind).map((row) => ({ key: row.key, count: row.count }))

const questionsConsentOf = (rows: readonly AdminFeatureSplitRow[]): Models.AdminSuppressibleKey[] => {
  const split = splitOf(rows, 'questionsConsent')
  const found = split.map((row) => row.key).filter((key) => !QUESTIONS_CONSENT_ORDER.includes(key))
  return [...QUESTIONS_CONSENT_ORDER, ...found.sort()].map((key) => ({
    key,
    value: suppressedPeople(split.find((row) => row.key === key)?.count ?? 0),
  }))
}

export class GetFeaturesUseCase {
  private readonly featuresRepository = new AdminFeaturesRepository()
  private readonly productRepository = new AdminProductRepository()

  execute = async (now: Date = new Date()): Promise<Models.AdminFeatures> => {
    const [counts, splits, astrology] = await Promise.all([
      this.featuresRepository.getCounts(),
      this.featuresRepository.getSplits(),
      this.productRepository.countAstrologyIntent(now),
    ])

    return {
      asOf: now.toISOString(),
      accounts: counts.accounts,
      astrologyEffective: astrology.effective,
      astrologyIncomplete: astrology.incomplete,
      aiReflectionsEnabled: counts.aiReflectionsEnabled,
      resurfacingEnabled: counts.resurfacingEnabled,
      dreamJournalEnabled: counts.dreamJournalEnabled,
      foundingMembers: counts.foundingMembers,
      languages: splitOf(splits, 'language'),
      reflectionLenses: splitOf(splits, 'reflectionLens'),
      awarenessConsent: {
        granted: suppressedPeople(counts.awarenessGranted),
        withdrawn: suppressedPeople(counts.awarenessWithdrawn),
        never: suppressedPeople(counts.awarenessNever),
      },
      questionsConsent: questionsConsentOf(splits),
      terms: {
        currentVersion: LEGAL_DOCUMENTS_VERSION,
        acceptedCurrent: counts.termsAcceptedCurrent,
        pending: counts.termsPending,
        declined: counts.termsDeclined,
      },
    }
  }
}
