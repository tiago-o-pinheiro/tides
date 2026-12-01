import { ACCEPTED_LEGAL_DOCUMENTS_VERSIONS, type Models } from '@tides/models'
import { isUnder } from '../../../core/lib/age'

export const AWARENESS_MINIMUM_AGE = 16

export type AwarenessConsentColumns = {
  awarenessConsentGrantedAt: Date | null
  awarenessConsentVersion: string | null
  awarenessConsentLocale: string | null
  awarenessConsentWithdrawnAt: Date | null
}

export type AwarenessConsentRecord = {
  standing: Models.AwarenessConsentStanding
  grantedAt: Date | null
  version: string | null
  locale: string | null
  withdrawnAt: Date | null
}

export const NEVER_CHOSEN: AwarenessConsentRecord = {
  standing: 'never-chosen',
  grantedAt: null,
  version: null,
  locale: null,
  withdrawnAt: null,
}

export const readAwarenessConsent = (columns: AwarenessConsentColumns | null): AwarenessConsentRecord => {
  if (columns === null) return NEVER_CHOSEN
  const grantedAt = columns.awarenessConsentGrantedAt ?? null
  const version = columns.awarenessConsentVersion ?? null
  const locale = columns.awarenessConsentLocale ?? null
  const withdrawnAt = columns.awarenessConsentWithdrawnAt ?? null
  if (grantedAt === null || version === null || locale === null) return NEVER_CHOSEN
  return { standing: withdrawnAt === null ? 'granted' : 'withdrawn', grantedAt, version, locale, withdrawnAt }
}

export const isOldEnoughForAwareness = (birthDate: Date | null, now: Date): boolean =>
  !isUnder(birthDate, AWARENESS_MINIMUM_AGE, now)

export const isAwarenessOfferable = (
  person: { birthDate: Date | null; termsAcceptedVersion: string | null },
  now: Date,
): boolean =>
  isOldEnoughForAwareness(person.birthDate, now) &&
  person.termsAcceptedVersion !== null &&
  ACCEPTED_LEGAL_DOCUMENTS_VERSIONS.includes(person.termsAcceptedVersion)

export const isConsentEffective = (record: AwarenessConsentRecord, birthDate: Date | null, now: Date): boolean =>
  record.standing === 'granted' && isOldEnoughForAwareness(birthDate, now)
