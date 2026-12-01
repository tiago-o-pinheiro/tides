import { describe, expect, it } from 'vitest'
import { SUPPORTED_LOCALES, dictionaries } from './translator'

const LOCATION_KEYS = ['legal.notice.privacy.location', 'legal.notice.privacy.place'] as const

const STALE_ANDROID_APPROXIMATE_CLAIM = [
  /on Android it stays approximate/i,
  /en Android sigue siendo aproximada/i,
  /no Android, ela continua aproximada/i,
] as const

const GRID_CLAIM = {
  en: /about 3 km/,
  es: /unos 3 km/,
  'pt-br': /(cerca de|uns) 3 km/,
} as const

describe('[location notice] precise on the phone, a 3 km grid off it', () => {
  it('Given both location clauses, should exist in every shipped language', () => {
    for (const locale of SUPPORTED_LOCALES) {
      for (const key of LOCATION_KEYS) {
        expect(dictionaries[locale][key], `${locale} ${key}`).toBeTruthy()
      }
    }
  })

  it('Given the location clause, should no longer say Android stays approximate', () => {
    for (const locale of SUPPORTED_LOCALES) {
      for (const claim of STALE_ANDROID_APPROXIMATE_CLAIM) {
        expect(dictionaries[locale]['legal.notice.privacy.location']).not.toMatch(claim)
      }
    }
  })

  it('Given both clauses, should state the 3 km grid in each language', () => {
    for (const locale of SUPPORTED_LOCALES) {
      for (const key of LOCATION_KEYS) {
        expect(dictionaries[locale][key], `${locale} ${key}`).toMatch(GRID_CLAIM[locale])
      }
    }
  })

  it('Given the location clause, should keep the app name as a variable rather than a literal', () => {
    for (const locale of SUPPORTED_LOCALES) {
      expect(dictionaries[locale]['legal.notice.privacy.location']).toContain('${appName}')
    }
  })
})
