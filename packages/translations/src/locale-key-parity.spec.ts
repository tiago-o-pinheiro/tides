import { describe, expect, it } from 'vitest'
import { translations as en } from './en'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'

const TARGET_LOCALES = {
  es,
  'pt-br': ptBr,
} as const

const referenceKeys = Object.keys(en).sort()
const placeholdersOf = (value: string): string[] =>
  [...value.matchAll(/\$\{([^}]+)\}/g)].map((match) => match[1]!).sort()

const APP_NAME_VARIABLE = 'appName'

/**
 * `appName` is filled for every key by the app itself, so a locale that leaves it out
 * can never leak a raw `${…}`. Only keys whose native authoring deliberately does not
 * name the app may omit it; every caller-supplied variable must still match exactly.
 */
const KEYS_THAT_MAY_OMIT_APP_NAME: Partial<Record<string, readonly string[]>> = {
  'you.sky.location.aside': ['pt-br'],
}

const comparablePlaceholders = (key: string, locale: string, value: string): string[] => {
  const variables = [...new Set(placeholdersOf(value))]
  return KEYS_THAT_MAY_OMIT_APP_NAME[key]?.includes(locale) === true
    ? variables.filter((variable) => variable !== APP_NAME_VARIABLE)
    : variables
}

describe('[translations] locale key parity', () => {
  for (const [locale, dictionary] of Object.entries(TARGET_LOCALES)) {
    it(`Given the ${locale} dictionary, should hold exactly the keys EN holds`, () => {
      const keys = Object.keys(dictionary).sort()
      const missing = referenceKeys.filter((key) => !keys.includes(key))
      const extra = keys.filter((key) => !referenceKeys.includes(key))

      expect({ missing, extra }).toEqual({ missing: [], extra: [] })
    })

    it(`Given the ${locale} dictionary, should leave no value empty`, () => {
      const empty = Object.entries(dictionary)
        .filter(([, value]) => value.trim().length === 0)
        .map(([key]) => key)

      expect(empty).toEqual([])
    })

    it(`Given the ${locale} dictionary, should preserve each interpolation variable`, () => {
      const mismatches = referenceKeys.flatMap((key) => {
        const reference = comparablePlaceholders(key, locale, en[key as keyof typeof en])
        const actual = [...new Set(placeholdersOf(dictionary[key as keyof typeof dictionary]))]
        return reference.join(',') === actual.join(',') ? [] : [key]
      })

      expect(mismatches).toEqual([])
    })
  }

  it('Given a key allowed to omit the app name, should still hold every other variable EN holds', () => {
    for (const [key, locales] of Object.entries(KEYS_THAT_MAY_OMIT_APP_NAME)) {
      for (const locale of locales ?? []) {
        const dictionary = TARGET_LOCALES[locale as keyof typeof TARGET_LOCALES]
        const reference = comparablePlaceholders(key, locale, en[key as keyof typeof en])
        const actual = placeholdersOf(dictionary[key as keyof typeof dictionary]).filter(
          (variable) => variable !== APP_NAME_VARIABLE,
        )
        expect(actual).toEqual(reference)
      }
    }
  })
})
