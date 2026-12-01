import { describe, expect, it } from 'vitest'
import type { HouseNumber } from '../types'
import { houseAreaThemes } from './house-area-themes'
import { natalHouseAreaThemes } from './natal-house-area-themes'

const HOUSES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const
const LOCALES = ['en', 'es', 'pt-br'] as const

const OVERRIDES = new Set([
  '1:en',
  '1:es',
  '1:pt-br',
  '4:es',
  '7:pt-br',
  '9:pt-br',
  '10:es',
  '11:es',
  '12:pt-br',
])

describe('[natalHouseAreaThemes]', () => {
  it('should provide non-empty natal language for every house and shipped locale', () => {
    for (const house of HOUSES) {
      for (const locale of LOCALES) {
        expect(natalHouseAreaThemes[house].area[locale].trim()).not.toBe('')
      }
    }
  })

  it('should keep reviewed daily house language unchanged outside the natal overrides', () => {
    for (const house of HOUSES) {
      for (const locale of LOCALES) {
        if (OVERRIDES.has(`${house}:${locale}`)) continue
        expect(natalHouseAreaThemes[house].area[locale]).toBe(
          houseAreaThemes[house].area[locale],
        )
      }
    }
  })

  it('should use the reviewed natal overrides without changing the daily layer', () => {
    const expected: Partial<
      Record<HouseNumber, Partial<Record<(typeof LOCALES)[number], string>>>
    > = {
      1: {
        en: 'how you present yourself to others',
        es: 'cómo te presentas, cómo el mundo sale a tu encuentro',
        'pt-br': 'como você se apresenta aos outros',
      },
      4: { es: 'el hogar, las raíces, lo que te sostiene' },
      7: { 'pt-br': 'suas relações próximas e o que aprende com elas' },
      9: { 'pt-br': 'suas ideias, crenças e vontade de aprender' },
      10: { es: 'tu faceta pública, el papel desde el que te ven' },
      11: {
        es: 'las amistades, el círculo amplio, aquello hacia lo que orientas tus esperanzas',
      },
      12: { 'pt-br': 'o descanso, os sonhos e sua vida interior' },
    }

    for (const [houseKey, locales] of Object.entries(expected)) {
      const house = Number(houseKey) as HouseNumber
      for (const [locale, phrase] of Object.entries(locales ?? {})) {
        expect(natalHouseAreaThemes[house].area[locale as (typeof LOCALES)[number]]).toBe(
          phrase,
        )
      }
    }
    expect(houseAreaThemes[1].area.en).toBe(
      'how you present yourself',
    )
  })
})
