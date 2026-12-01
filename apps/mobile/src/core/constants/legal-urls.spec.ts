import { describe, expect, it } from 'vitest'
import { SUPPORTED_LOCALES } from '@tides/translations'
import { SITE_ORIGIN, privacyUrl, termsUrl } from './legal-urls'

describe('[legal-urls]', () => {
  it('Given each supported locale, should build a locale-prefixed URL on the site origin', () => {
    for (const locale of SUPPORTED_LOCALES) {
      expect(privacyUrl(locale)).toBe(`${SITE_ORIGIN}/${locale}/privacy`)
      expect(termsUrl(locale)).toBe(`${SITE_ORIGIN}/${locale}/terms`)
    }
  })

  it('Given an unknown locale, should fall back to en', () => {
    expect(privacyUrl('fr')).toBe(`${SITE_ORIGIN}/en/privacy`)
    expect(termsUrl('pt')).toBe(`${SITE_ORIGIN}/en/terms`)
  })

  it('Given a missing locale, should fall back to en', () => {
    expect(privacyUrl()).toBe(`${SITE_ORIGIN}/en/privacy`)
    expect(privacyUrl(null)).toBe(`${SITE_ORIGIN}/en/privacy`)
    expect(termsUrl(undefined)).toBe(`${SITE_ORIGIN}/en/terms`)
    expect(termsUrl('')).toBe(`${SITE_ORIGIN}/en/terms`)
  })
})
