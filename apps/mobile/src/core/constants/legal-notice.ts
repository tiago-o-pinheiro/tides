import { LEGAL_DOCUMENTS_VERSION } from '@tides/models'

export const LEGAL_NOTICE_VERSION = LEGAL_DOCUMENTS_VERSION

// The first instant privacy 1.16 / terms 1.8 are *verified* publicly served,
// not the instant the deploy started. Erring late is deliberate: a value in the
// past silently acknowledges documents an account never saw, and that is not
// recoverable; a late one only over-shows.
export const LEGAL_NOTICE_PUBLISHED_AT = '2026-11-12T22:03:27Z'

const parsedPublication = Date.parse(LEGAL_NOTICE_PUBLISHED_AT)

// An unparseable date falls to "everyone predates it" because over-showing is
// recoverable and under-showing is not — a notice nobody sees is the failure that
// breaks Terms §8(2).
export const LEGAL_NOTICE_EFFECTIVE_AT = Number.isNaN(parsedPublication)
  ? Number.POSITIVE_INFINITY
  : parsedPublication
