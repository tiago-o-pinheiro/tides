import { LEGAL_DOCUMENTS_VERSION } from '@tides/models'

export const newAccountTermsStamp = (now: Date = new Date()): { termsAcceptedVersion: string; termsAcceptedAt: Date } => ({
  termsAcceptedVersion: LEGAL_DOCUMENTS_VERSION,
  termsAcceptedAt: now,
})
