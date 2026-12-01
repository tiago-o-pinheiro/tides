import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { translations as en } from './en'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'
import { type TranslationKey } from './translation.types'

const MODELS_AUTH = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../models/src/types/auth.ts',
)

const DICTIONARIES = { en, es, 'pt-br': ptBr } as const

type Locale = keyof typeof DICTIONARIES

type SpelledConstant = {
  constant: string
  keys: readonly TranslationKey[]
  words: Record<number, Record<Locale, string>>
}

// The sign-in copy states two of the shared auth constants as words rather
// than interpolating them, so each one can drift into a lie the form itself
// contradicts — a floor of "ten characters" over a field that rejects at a
// different number, read by someone in the middle of trying to get in.
const SPELLED_CONSTANTS: readonly SpelledConstant[] = [
  {
    constant: 'EMAIL_PASSWORD_MIN_LENGTH',
    keys: ['auth.email.password.floor'],
    words: { 10: { en: 'ten', es: 'diez', 'pt-br': 'dez' } },
  },
  {
    constant: 'EMAIL_AUTH_CODE_LENGTH',
    keys: [
      'auth.email.confirm.sub',
      'auth.email.field.code.label',
      'auth.email.recover.confirm.sub',
    ],
    words: { 6: { en: 'six', es: 'seis', 'pt-br': 'seis' } },
  },
]

const readConstant = (name: string): number => {
  const source = readFileSync(MODELS_AUTH, 'utf8')
  const match = source.match(new RegExp(`${name}\\s*=\\s*(\\d+)`))
  expect(match, `${name} was not found in ${MODELS_AUTH}`).not.toBeNull()
  return Number((match as RegExpMatchArray)[1])
}

const wordFor = (spelled: SpelledConstant, value: number, locale: Locale): string => {
  const word = spelled.words[value]?.[locale]
  if (word === undefined) {
    throw new Error(
      `No ${locale} word is recorded for ${spelled.constant} = ${value}. Record it in SPELLED_CONSTANTS in the same change that moved the constant.`,
    )
  }
  return word
}

const namesTheWord = (copy: string, word: string): boolean =>
  new RegExp(`\\b${word}\\b`, 'i').test(copy)

describe('[translations] the email sign-in copy names the real auth constants', () => {
  for (const spelled of SPELLED_CONSTANTS) {
    for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
      it(`Given ${spelled.constant}, should spell it out in every ${locale} string that states it`, () => {
        const word = wordFor(spelled, readConstant(spelled.constant), locale as Locale)

        for (const key of spelled.keys) {
          const copy = dictionary[key]
          expect(
            namesTheWord(copy, word),
            `[${locale}] "${key}" does not name "${word}". Copy was: "${copy}"`,
          ).toBe(true)
        }
      })
    }
  }
})
