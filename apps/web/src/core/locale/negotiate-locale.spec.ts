import { describe, expect, it } from 'vitest'
import { negotiateLocale } from './negotiate-locale'

describe('[negotiateLocale]', () => {
  it('Given no header, should fall back to English', () => {
    expect(negotiateLocale(null)).toBe('en')
    expect(negotiateLocale(undefined)).toBe('en')
    expect(negotiateLocale('')).toBe('en')
  })

  it('Given an exact locale tag, should match it', () => {
    expect(negotiateLocale('pt-BR')).toBe('pt-br')
  })

  it('Given a regional tag, should match on the primary subtag', () => {
    expect(negotiateLocale('es-AR,es;q=0.9')).toBe('es')
    expect(negotiateLocale('pt-PT')).toBe('pt-br')
  })

  it('Given competing tags, should honour the quality ranking over document order', () => {
    expect(negotiateLocale('en;q=0.4,es;q=0.8')).toBe('es')
  })

  it('Given a tag with zero quality, should ignore it', () => {
    expect(negotiateLocale('es;q=0,en;q=0.5')).toBe('en')
  })

  it('Given a legacy Catalan device locale, should fall back to Spanish', () => {
    expect(negotiateLocale('ca-ES')).toBe('es')
    expect(negotiateLocale('de;q=0.9,ca;q=1.0')).toBe('es')
  })

  it('Given only unsupported languages, should fall back to English', () => {
    expect(negotiateLocale('de-DE,fr;q=0.8')).toBe('en')
  })
})
