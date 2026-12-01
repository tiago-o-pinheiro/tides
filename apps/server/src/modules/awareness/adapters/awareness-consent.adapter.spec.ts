import { describe, expect, it } from 'vitest'
import { LEGAL_DOCUMENTS_VERSION } from '@tides/models'
import {
  isAwarenessOfferable,
  isConsentEffective,
  readAwarenessConsent,
  type AwarenessConsentColumns,
} from './awareness-consent.adapter'

const GRANTED_AT = new Date('2026-10-01T09:00:00.000Z')
const WITHDRAWN_AT = new Date('2026-10-05T09:00:00.000Z')

const columns = (overrides: Partial<AwarenessConsentColumns> = {}): AwarenessConsentColumns => ({
  awarenessConsentGrantedAt: GRANTED_AT,
  awarenessConsentVersion: 'awareness-consent:1',
  awarenessConsentLocale: 'en',
  awarenessConsentWithdrawnAt: null,
  ...overrides,
})

describe('[readAwarenessConsent]', () => {
  it('Given every column null, should read never-chosen', () => {
    expect(
      readAwarenessConsent({
        awarenessConsentGrantedAt: null,
        awarenessConsentVersion: null,
        awarenessConsentLocale: null,
        awarenessConsentWithdrawnAt: null,
      }).standing,
    ).toBe('never-chosen')
  })

  it('Given no row at all, should read never-chosen', () => {
    expect(readAwarenessConsent(null).standing).toBe('never-chosen')
  })

  it.each([
    ['grantedAt', { awarenessConsentGrantedAt: null }],
    ['version', { awarenessConsentVersion: null }],
    ['locale', { awarenessConsentLocale: null }],
  ])('Given only %s missing, should read never-chosen and not repair the record', (_name, missing) => {
    const record = readAwarenessConsent(columns({ ...missing, awarenessConsentWithdrawnAt: WITHDRAWN_AT }))

    expect(record.standing).toBe('never-chosen')
    expect(record.withdrawnAt).toBeNull()
  })

  it('Given a full grant, should read granted with its fields', () => {
    expect(readAwarenessConsent(columns())).toEqual({
      standing: 'granted',
      grantedAt: GRANTED_AT,
      version: 'awareness-consent:1',
      locale: 'en',
      withdrawnAt: null,
    })
  })

  it('Given a withdrawal after a grant, should read withdrawn and keep the grant fields', () => {
    expect(readAwarenessConsent(columns({ awarenessConsentWithdrawnAt: WITHDRAWN_AT }))).toEqual({
      standing: 'withdrawn',
      grantedAt: GRANTED_AT,
      version: 'awareness-consent:1',
      locale: 'en',
      withdrawnAt: WITHDRAWN_AT,
    })
  })

  it('Given a withdrawal followed by a new grant that cleared withdrawnAt, should read granted again', () => {
    const regrantedAt = new Date('2026-10-09T09:00:00.000Z')

    const record = readAwarenessConsent(columns({ awarenessConsentGrantedAt: regrantedAt, awarenessConsentWithdrawnAt: null }))

    expect(record.standing).toBe('granted')
    expect(record.grantedAt).toBe(regrantedAt)
  })
})

describe('[isConsentEffective]', () => {
  const now = new Date('2026-10-18T12:00:00.000Z')

  it('Given a current grant and no known birth date, should be effective', () => {
    expect(isConsentEffective(readAwarenessConsent(columns()), null, now)).toBe(true)
  })

  it('Given a grant on any stored version, should be effective', () => {
    const record = readAwarenessConsent(columns({ awarenessConsentVersion: 'awareness-consent:0', awarenessConsentLocale: 'ca' }))

    expect(isConsentEffective(record, null, now)).toBe(true)
  })

  it('Given a withdrawn or never-chosen record, should not be effective', () => {
    expect(isConsentEffective(readAwarenessConsent(columns({ awarenessConsentWithdrawnAt: WITHDRAWN_AT })), null, now)).toBe(false)
    expect(isConsentEffective(readAwarenessConsent(null), null, now)).toBe(false)
  })

  it('Given a current grant on an account that is now under 16, should not be effective', () => {
    const under16 = new Date('2012-06-01T00:00:00.000Z')

    expect(isAwarenessOfferable({ birthDate: under16, termsAcceptedVersion: LEGAL_DOCUMENTS_VERSION }, now)).toBe(false)
    expect(isConsentEffective(readAwarenessConsent(columns()), under16, now)).toBe(false)
  })
})

describe('[isConsentEffective] across a document version change', () => {
  const now = new Date('2026-10-31T12:00:00.000Z')

  it('Given a grant held by a user who accepted 1.13, should stay effective', () => {
    expect(isConsentEffective(readAwarenessConsent(columns()), new Date('1990-01-01T00:00:00.000Z'), now)).toBe(true)
  })
})

describe('[isAwarenessOfferable]', () => {
  const now = new Date('2026-10-18T12:00:00.000Z')
  const adult = new Date('1990-01-01T00:00:00.000Z')

  it('Given an adult on the current Terms, should be offerable', () => {
    expect(isAwarenessOfferable({ birthDate: adult, termsAcceptedVersion: LEGAL_DOCUMENTS_VERSION }, now)).toBe(true)
  })

  it('Given no birth date and the current Terms, should be offerable', () => {
    expect(isAwarenessOfferable({ birthDate: null, termsAcceptedVersion: LEGAL_DOCUMENTS_VERSION }, now)).toBe(true)
  })

  it('Given an adult who accepted 1.12 and has not answered a later version yet, should stay offerable', () => {
    expect(isAwarenessOfferable({ birthDate: adult, termsAcceptedVersion: 'privacy:1.12|terms:1.7' }, now)).toBe(true)
  })

  it('Given an adult who accepted 1.13, should stay offerable', () => {
    expect(isAwarenessOfferable({ birthDate: adult, termsAcceptedVersion: 'privacy:1.13|terms:1.7' }, now)).toBe(true)
  })

  it.each([null, 'privacy:1.11|terms:1.6'])('Given Terms accepted as %s, should not be offerable', (accepted) => {
    expect(isAwarenessOfferable({ birthDate: adult, termsAcceptedVersion: accepted }, now)).toBe(false)
  })
})
