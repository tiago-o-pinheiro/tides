import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { translations as en } from './en'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'

const MODELS_AUTH = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../models/src/types/auth.ts',
)

const DICTIONARIES = { en, es, 'pt-br': ptBr } as const

type Locale = keyof typeof DICTIONARIES

const TTL_WORD: Record<number, Record<Locale, string>> = {
  15: { en: 'fifteen', es: 'quince', 'pt-br': 'quinze' },
}

const readTtlMinutes = (): number => {
  const source = readFileSync(MODELS_AUTH, 'utf8')
  const match = source.match(/EMAIL_AUTH_CODE_TTL_MINUTES\s*=\s*(\d+)/)
  expect(match, `EMAIL_AUTH_CODE_TTL_MINUTES was not found in ${MODELS_AUTH}`).not.toBeNull()
  return Number((match as RegExpMatchArray)[1])
}

const ttlWordFor = (minutes: number, locale: Locale): string => {
  const word = TTL_WORD[minutes]?.[locale]
  if (word === undefined) {
    throw new Error(
      `No ${locale} word is recorded for a ${minutes}-minute TTL. Record it in TTL_WORD in the same change that moved the constant.`,
    )
  }
  return word
}

// The expiry sentence quotes the code's life in prose, in every locale. A TTL
// change that left these strings behind would make the app state a fact it no
// longer keeps — the TRIAL_DAYS defect class, in a different namespace.
describe('[translations] the code-expiry sentence names the real TTL', () => {
  for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
    it(`Given the shared TTL constant, should spell it out in the ${locale} expiry body`, () => {
      const word = ttlWordFor(readTtlMinutes(), locale as Locale)
      const copy = dictionary['auth.email.code.expired.body']

      expect(
        copy.toLowerCase().includes(word),
        `[${locale}] "auth.email.code.expired.body" does not name "${word}". Copy was: "${copy}"`,
      ).toBe(true)
    })
  }
})
