import { describe, expect, it } from 'vitest'
import { LEGAL_DOCUMENTS_VERSION } from '@tides/models'
import { newAccountTermsStamp } from './new-account-terms-stamp'

describe('[newAccountTermsStamp]', () => {
  it('Given a creation instant, should stamp the current documents version at that instant', () => {
    const now = new Date('2026-10-18T12:00:00.000Z')

    expect(newAccountTermsStamp(now)).toEqual({ termsAcceptedVersion: LEGAL_DOCUMENTS_VERSION, termsAcceptedAt: now })
  })
})
