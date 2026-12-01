import { describe, expect, it } from 'vitest'
import { translations as en } from './en'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'
import { type TranslationKey } from './translation.types'

// A calm statement of a fact is not a ticking clock, and the distance between
// them is one word. The mechanical half of that line is testable: no digit may
// appear on the surface (fourteen is spelled, so it can never be subtracted
// from), and no exclamation may raise the register. The rest — a re-authored
// value that crosses the line in prose with no numeral in it — is a review
// gate, not a test gate, and is declared as such rather than faked here.

const TRIAL_ENDING_KEYS: readonly TranslationKey[] = [
  'today.trial-ending.fact',
  'today.trial-ending.stays',
  'today.trial-ending.plus',
  'today.trial-ending.cta',
  'today.trial-ending.stay',
  'today.trial-ending.label',
]

const DICTIONARIES = { en, es,  'pt-br': ptBr } as const

describe('[translations] the trial ending states a length, never a countdown', () => {
  for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
    it(`Given the ${locale} dictionary, should carry all six trial-ending values as non-empty prose`, () => {
      for (const key of TRIAL_ENDING_KEYS) {
        expect(dictionary[key]?.trim().length, `[${locale}] "${key}" is empty`).toBeGreaterThan(0)
      }
    })

    it(`Given the ${locale} dictionary, should spell every trial-ending value without a digit or an exclamation`, () => {
      for (const key of TRIAL_ENDING_KEYS) {
        const copy = dictionary[key]
        expect(/\d/.test(copy), `[${locale}] "${key}" carries a numeral: "${copy}"`).toBe(
          false,
        )
        expect(copy.includes('!'), `[${locale}] "${key}" raises the register: "${copy}"`).toBe(
          false,
        )
      }
    })
  }
})
