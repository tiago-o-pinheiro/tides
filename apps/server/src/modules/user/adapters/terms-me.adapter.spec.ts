import { describe, expect, it } from 'vitest'
import { termsMeFields } from './terms-me.adapter'

describe('[termsMeFields]', () => {
  it('Given an account that never met the Terms record, should answer both as null', () => {
    expect(termsMeFields({})).toEqual({ termsAcceptedVersion: null, termsDeclinedAt: null })
  })

  it('Given an accepted version and a decline, should carry the version and the ISO instant', () => {
    expect(
      termsMeFields({ termsAcceptedVersion: 'privacy:1.11|terms:1.6', termsDeclinedAt: new Date('2026-10-18T12:00:00.000Z') }),
    ).toEqual({ termsAcceptedVersion: 'privacy:1.11|terms:1.6', termsDeclinedAt: '2026-10-18T12:00:00.000Z' })
  })
})
