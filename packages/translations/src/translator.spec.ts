import { describe, expect, it } from 'vitest'
import { normalizeLocale, SUPPORTED_LOCALES } from './translator'

describe('[normalizeLocale]', () => {
  it('keeps every currently supported locale', () => {
    for (const locale of SUPPORTED_LOCALES) expect(normalizeLocale(locale)).toBe(locale)
  })

  it('maps retired Catalan locale forms to Spanish', () => {
    expect(normalizeLocale('ca')).toBe('es')
    expect(normalizeLocale('CA-ES')).toBe('es')
    expect(normalizeLocale('ca-valencia')).toBe('es')
  })

  it('uses the requested fallback for unsupported or missing values', () => {
    expect(normalizeLocale('fr')).toBe('en')
    expect(normalizeLocale(undefined, 'pt-br')).toBe('pt-br')
  })
})
