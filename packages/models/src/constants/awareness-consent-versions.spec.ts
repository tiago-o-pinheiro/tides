import { describe, expect, it } from 'vitest'
import { AWARENESS_CONSENT_VERSIONS } from './awareness-consent-versions'

describe('[AWARENESS_CONSENT_VERSIONS]', () => {
  it('Given the three shipped locales, should carry exactly those keys', () => {
    expect(Object.keys(AWARENESS_CONSENT_VERSIONS).sort()).toEqual(['en', 'es', 'pt-br'])
  })

  it.each(Object.entries(AWARENESS_CONSENT_VERSIONS))(
    'Given %s, should name its version with a single number',
    (_locale, entry) => {
      expect(entry.version).toMatch(/^awareness-consent:\d+$/)
    },
  )
})
