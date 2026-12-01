import { describe, expect, it, vi } from 'vitest'

vi.mock('../auth', () => ({ useAuth: () => ({ user: null }) }))
vi.mock('../../constants/legal-notice', () => ({
  LEGAL_NOTICE_VERSION: 'privacy:1.12|terms:1.7',
}))

import { isTermsReadOnly } from './terms-read-only'

const CURRENT = 'privacy:1.12|terms:1.7'

describe('[isTermsReadOnly]', () => {
  it('Given a declined account that has not accepted the current version, should be read-only', () => {
    expect(
      isTermsReadOnly({ termsDeclinedAt: '2026-10-18T10:00:00Z', termsAcceptedVersion: null }),
    ).toBe(true)
  })

  it('Given a declined account holding an older accepted version, should be read-only', () => {
    expect(
      isTermsReadOnly({
        termsDeclinedAt: '2026-10-18T10:00:00Z',
        termsAcceptedVersion: 'privacy:1.11|terms:1.6',
      }),
    ).toBe(true)
  })

  it('Given a declined account that then accepted the current version, should not be read-only', () => {
    expect(
      isTermsReadOnly({ termsDeclinedAt: '2026-10-18T10:00:00Z', termsAcceptedVersion: CURRENT }),
    ).toBe(false)
  })

  it('Given an account that never declined, should not be read-only', () => {
    expect(isTermsReadOnly({ termsDeclinedAt: null, termsAcceptedVersion: null })).toBe(false)
  })

  it('Given a cached user without the terms fields, should not be read-only', () => {
    expect(isTermsReadOnly({})).toBe(false)
  })

  it('Given no user, should not be read-only', () => {
    expect(isTermsReadOnly(null)).toBe(false)
  })
})
