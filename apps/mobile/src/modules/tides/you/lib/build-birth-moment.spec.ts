import { describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'
import {
  translate,
  type SupportedLocale,
  type Translation,
  type TranslationKey,
} from '@tides/translations'

vi.mock('../../../language', () => ({}))

import { buildBirthMoment } from './build-birth-moment'

const translatorFor =
  (locale: SupportedLocale) =>
  (id: TranslationKey, replace?: Translation['replace']): string =>
    translate({ id, ...(replace ? { replace } : {}) }, locale)

const userWith = (
  overrides: Partial<Pick<Models.User, 'birthDate' | 'birthTime' | 'birthPlace'>>,
) =>
  ({
    birthDate: '1989-07-03',
    birthTime: '04:15',
    birthPlace: 'Braga, Portugal',
    ...overrides,
  }) as Pick<Models.User, 'birthDate' | 'birthTime' | 'birthPlace'>

describe('[buildBirthMoment]', () => {
  it('Given a whole birth moment, should name the day, the hour and the place', () => {
    expect(buildBirthMoment(userWith({}), translatorFor('es'))).toBe(
      'El cielo del 3 de julio de 1989, a las 04:15, en Braga.',
    )
  })

  it('Given the country rides along with the city, should say only where the reader was born', () => {
    const line = buildBirthMoment(userWith({}), translatorFor('en'))

    expect(line).toContain('Braga')
    expect(line).not.toContain('Portugal')
  })

  it('Given no hour was ever given, should say the day and the place without inventing a time', () => {
    expect(
      buildBirthMoment(userWith({ birthTime: null }), translatorFor('es')),
    ).toBe('El cielo del 3 de julio de 1989, en Braga.')
  })

  it('Given no place was ever given, should say the day and the hour alone', () => {
    expect(
      buildBirthMoment(userWith({ birthPlace: null }), translatorFor('es')),
    ).toBe('El cielo del 3 de julio de 1989, a las 04:15.')
  })

  it('Given only a date, should say only the date', () => {
    expect(
      buildBirthMoment(
        userWith({ birthTime: null, birthPlace: null }),
        translatorFor('es'),
      ),
    ).toBe('El cielo del 3 de julio de 1989.')
  })

  it('Given no birth date at all, should say nothing rather than a half sentence', () => {
    expect(buildBirthMoment(userWith({ birthDate: null }), translatorFor('es'))).toBeNull()
    expect(buildBirthMoment(null, translatorFor('es'))).toBeNull()
  })

  it('Given a stored hour without its leading zero, should still read as a clock', () => {
    expect(buildBirthMoment(userWith({ birthTime: '4:15' }), translatorFor('es'))).toBe(
      'El cielo del 3 de julio de 1989, a las 04:15, en Braga.',
    )
  })

  it('Given an hour the clock cannot hold, should drop it rather than print it', () => {
    expect(
      buildBirthMoment(userWith({ birthTime: '25:99' }), translatorFor('es')),
    ).toBe('El cielo del 3 de julio de 1989, en Braga.')
  })


  it('Given every month in every locale, should name it rather than crash on a missing cell', () => {
    for (const locale of ['en', 'es',  'pt-br'] as const) {
      for (let month = 1; month <= 12; month += 1) {
        const birthDate = `1989-${String(month).padStart(2, '0')}-03`
        const line = buildBirthMoment(userWith({ birthDate }), translatorFor(locale))

        expect({ locale, month, empty: (line ?? '').length === 0 }).toEqual({
          locale,
          month,
          empty: false,
        })
      }
    }
  })

  it('Given every locale, should leave no interpolation slot unfilled', () => {
    for (const locale of ['en', 'es',  'pt-br'] as const) {
      const line = buildBirthMoment(userWith({}), translatorFor(locale))

      expect({ locale, line }).toEqual({ locale, line: expect.any(String) })
      expect(line).not.toContain('${')
    }
  })
})
