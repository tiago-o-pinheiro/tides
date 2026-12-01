import { describe, expect, it } from 'vitest'
import { translations as en } from './en'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'

// TERMS_DECLINE_DELETE_DAYS (apps/server/src/services/terms-decline-sweep) is 30.
// Translations cannot import the server, so the number is pinned by hand here:
// when the constant moves, change these words in the same change.
const HAZE_DAYS_WORD = { en: 'thirty', es: 'treinta', ptBr: 'trinta' } as const

describe('[legal.notice.declined.haze] the decline window', () => {
  it.each([
    ['en', en, HAZE_DAYS_WORD.en],
    ['es', es, HAZE_DAYS_WORD.es],
    ['pt-br', ptBr, HAZE_DAYS_WORD.ptBr],
  ] as const)('Given %s, should name the server decline window in words', (_locale, catalog, word) => {
    expect(catalog['legal.notice.declined.haze']).toContain(word)
  })

  it.each([
    ['en', en],
    ['es', es],
    ['pt-br', ptBr],
  ] as const)('Given %s, should state that the account is deleted, not only the journal', (_locale, catalog) => {
    expect(catalog['legal.notice.declined.haze']).toMatch(/account|cuenta|conta/)
  })
})
