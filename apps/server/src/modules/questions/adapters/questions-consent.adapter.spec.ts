import { describe, expect, it } from 'vitest'
import { readConsentRecord, toQuestionsState } from './questions-consent.adapter'

const AT = new Date('2026-08-01T10:00:00.000Z')

const held = {
  holdsAnswers: true,
  answeredItemCount: 2,
  respondedAt: '2026-08-20T10:00:00.000Z',
}

describe('[questions-consent] the three states are three, never two plus a default', () => {
  it('Given no user row, should read as never-asked', () => {
    expect(readConsentRecord(null)).toEqual({
      standing: 'never-asked',
      decidedAt: null,
      version: null,
    })
  })

  it('Given every column null, should read as never-asked — an absence is not a consent', () => {
    expect(
      readConsentRecord({
        questionsConsentAt: null,
        questionsConsentVersion: null,
        questionsConsentDecision: null,
      }).standing,
    ).toBe('never-asked')
  })

  it('Given a recorded refusal, should read as refused rather than as never-asked — they are different legal positions', () => {
    expect(
      readConsentRecord({
        questionsConsentAt: AT,
        questionsConsentVersion: 'consent:2',
        questionsConsentDecision: 'refused',
      }),
    ).toEqual({ standing: 'refused', decidedAt: AT.toISOString(), version: 'consent:2' })
  })

  it('Given a recorded grant, should read as granted and carry when and to what', () => {
    expect(
      readConsentRecord({
        questionsConsentAt: AT,
        questionsConsentVersion: 'consent:2',
        questionsConsentDecision: 'granted',
      }),
    ).toEqual({ standing: 'granted', decidedAt: AT.toISOString(), version: 'consent:2' })
  })

  it('Given a decision with no moment, should read as never-asked rather than as a consent nobody can date', () => {
    expect(
      readConsentRecord({
        questionsConsentAt: null,
        questionsConsentVersion: 'consent:2',
        questionsConsentDecision: 'granted',
      }).standing,
    ).toBe('never-asked')
  })

  it('Given a decision with no version, should read as never-asked rather than as a consent to nothing in particular', () => {
    expect(
      readConsentRecord({
        questionsConsentAt: AT,
        questionsConsentVersion: null,
        questionsConsentDecision: 'granted',
      }).standing,
    ).toBe('never-asked')
  })

  it('Given a decision the code does not know, should read as never-asked rather than fall through as consented', () => {
    expect(
      readConsentRecord({
        questionsConsentAt: AT,
        questionsConsentVersion: 'consent:2',
        questionsConsentDecision: 'maybe',
      }).standing,
    ).toBe('never-asked')
  })
})

describe('[questions-consent] the wire state', () => {
  it('Given a held set and a granted consent, should carry both halves without either one editing the other', () => {
    expect(
      toQuestionsState(held, {
        standing: 'granted',
        decidedAt: AT.toISOString(),
        version: 'consent:2',
      }),
    ).toEqual({
      ...held,
      consentStanding: 'granted',
      consentDecidedAt: AT.toISOString(),
      consentVersion: 'consent:2',
    })
  })

  it('Given a never-asked consent, should still report the answers half untouched — the two halves are independent facts', () => {
    expect(
      toQuestionsState(held, { standing: 'never-asked', decidedAt: null, version: null }),
    ).toEqual({
      ...held,
      consentStanding: 'never-asked',
      consentDecidedAt: null,
      consentVersion: null,
    })
  })
})
