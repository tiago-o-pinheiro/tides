import { describe, expect, it } from 'vitest'
import { translations as en } from './en'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'

const DICTIONARIES = {
  en,
  es,
  'pt-br': ptBr,
} as const

const DIAL_HOLD_KEYS = [
  'today.dial.hint-chosen',
  'today.dial.hint-holding',
  'entry.step0.dial-hint-chosen',
  'entry.step0.dial-hint-holding',
] as const

const SAVE_WORDS = /guard|keep this|keeping/i

describe('[translations] the saved line and the dial hold', () => {
  for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
    it(`Given the ${locale} dictionary before the journal tab is renamed, should say the day is saved without naming a tab`, () => {
      expect(dictionary['day.saved']).not.toContain('${')
    })

    it(`Given the ${locale} dictionary, should say the hold on the orb goes on rather than saves`, () => {
      expect(DIAL_HOLD_KEYS.filter((key) => SAVE_WORDS.test(dictionary[key]))).toEqual([])
    })
  }
})
