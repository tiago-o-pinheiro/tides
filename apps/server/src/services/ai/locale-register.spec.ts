import { describe, expect, it } from 'vitest'
import type { SupportedLocale } from '@tides/translations'
import { localeRegister } from './locale-register'

const ALL_LOCALES: readonly SupportedLocale[] = ['en', 'es',  'pt-br']

describe('[localeRegister]', () => {
  it.each(ALL_LOCALES)(
    'Given %s, should state that the reader\'s gender is unknown and must never be implied',
    (locale) => {
      expect(localeRegister(locale)).toContain(
        "The reader's gender is unknown and must never be implied",
      )
    },
  )

  it.each(['es',  'pt-br'] as const)(
    'Given %s, should still allow gender agreement with objects, the day or the sky',
    (locale) => {
      expect(localeRegister(locale)).toContain(
        'Agreement with objects, the day or the sky is normal and expected',
      )
    },
  )

  it.each(['es',  'pt-br'] as const)(
    'Given %s, should ban the inclusive-language devices that break the register',
    (locale) => {
      expect(localeRegister(locale)).toContain(
        'Never use "@", "/a", "x" or "-e" inclusive-language devices',
      )
    },
  )

  it('Given es, should forbid the reader-agreeing forms and offer invariant ones', () => {
    const register = localeRegister('es')

    expect(register).toContain('not "tú mismo", "ti mismo", "solo", "cansado"')
    expect(register).toContain('"triste", "alegre", "presente", "fuerte", "amable", "estable"')
    expect(register).toContain('"en calma", "con cansancio", "en soledad"')
  })


  it('Given pt-br, should forbid the reader-agreeing forms and offer invariant ones', () => {
    const register = localeRegister('pt-br')

    expect(register).toContain('not "você mesmo", "sozinho", "cansado", "tranquilo"')
    expect(register).toContain('"triste", "alegre", "presente", "forte", "amável"')
    expect(register).toContain('"em calma", "com cansaço", "em solidão"')
  })

  it('Given en, should keep the reader as "you" and forbid gendered pronouns for them', () => {
    const register = localeRegister('en')

    expect(register).toContain('never "himself" or "herself"')
    expect(register).toContain('Address the reader as "you"')
  })

})
