import { describe, expect, it } from 'vitest'
import { SUPPORTED_LOCALES, translate, type SupportedLocale } from './translator'
import { type Interpolation, type TranslationKey } from './translation.types'

const MONTHS_IN_YEAR = 12

const monthWithConnective = (locale: SupportedLocale, monthIndex: number): string =>
  translate({ id: `you.natal.sky.month.${monthIndex}` as TranslationKey }, locale)

const SENTENCES_TAKING_A_MONTH: readonly {
  id: TranslationKey
  otherSlots: Interpolation
}[] = [
  { id: 'notice.sky.date.until.far', otherSlots: { day: '25' } },
  { id: 'notice.sky.date.on.far', otherSlots: { day: '25' } },
  {
    id: 'tu.natal.scene',
    otherSlots: {
      weekday: 'W',
      year: '1992',
      sunVerb: 'V',
      sunSign: 'S',
      moonPhase: 'P',
      moonSign: 'M',
    },
  },
  {
    id: 'tu.natal.scene.cusp',
    otherSlots: {
      weekday: 'W',
      year: '1992',
      sunVerb: 'V',
      sunSign: 'S',
      moonPhase: 'P',
      moonSign: 'M',
      moonSignB: 'N',
    },
  },
  {
    id: 'you.natal.sky.moment',
    otherSlots: { day: '3', year: '1992', time: '04:15', place: 'Girona' },
  },
  {
    id: 'you.natal.sky.moment.no-time',
    otherSlots: { day: '3', year: '1992', place: 'Girona' },
  },
  {
    id: 'you.natal.sky.moment.no-place',
    otherSlots: { day: '3', year: '1992', time: '04:15' },
  },
  { id: 'you.natal.sky.moment.date-only', otherSlots: { day: '3', year: '1992' } },
]

const withPlainApostrophes = (line: string): string => line.replaceAll('\u2019', "'")

const assemble = (
  locale: SupportedLocale,
  id: TranslationKey,
  monthIndex: number,
  otherSlots: Interpolation,
): string =>
  withPlainApostrophes(
    translate(
      { id, replace: { ...otherSlots, month: monthWithConnective(locale, monthIndex) } },
      locale,
    ),
  )

const everyAssembledSentence = (
  locale: SupportedLocale,
): readonly { id: TranslationKey; monthIndex: number; line: string }[] =>
  SENTENCES_TAKING_A_MONTH.flatMap(({ id, otherSlots }) =>
    Array.from({ length: MONTHS_IN_YEAR }, (_, monthIndex) => ({
      id,
      monthIndex,
      line: assemble(locale, id, monthIndex, otherSlots),
    })),
  )

describe('[translations] the month connective', () => {


  it('Given any locale, should never double the connective the month already carries', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const doubled = everyAssembledSentence(locale).filter(({ line }) =>
        /\bde (de\b|d')/.test(line),
      )

      expect({ locale, doubled }).toEqual({ locale, doubled: [] })
    }
  })

  it('Given any locale, should leave no month slot unresolved', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const unresolved = everyAssembledSentence(locale).filter(({ line }) =>
        line.includes('${month}'),
      )

      expect({ locale, unresolved }).toEqual({ locale, unresolved: [] })
    }
  })

  it('Given the far contact date, should carry the month connective once, in its own language', () => {
    const until = (locale: SupportedLocale, monthIndex: number): string =>
      assemble(locale, 'notice.sky.date.until.far', monthIndex, { day: '25' })
    const on = (locale: SupportedLocale, monthIndex: number): string =>
      assemble(locale, 'notice.sky.date.on.far', monthIndex, { day: '25' })

    expect(until('en', 9)).toBe('until 25 October')
    expect(until('es', 9)).toBe('hasta el 25 de octubre')
    expect(until('pt-br', 9)).toBe('até 25 de outubro')

    expect(on('en', 9)).toBe('25 October')
    expect(on('es', 9)).toBe('25 de octubre')
    expect(on('pt-br', 9)).toBe('25 de outubro')
  })

  it('Given the birth scene, should open on the birth date in all three locales', () => {
    const opening = (locale: SupportedLocale, weekday: string): string =>
      assemble(locale, 'tu.natal.scene', 3, {
        weekday,
        year: '1992',
        sunVerb: 'V',
        sunSign: 'S',
        moonPhase: 'P',
        moonSign: 'M',
      }).split('.')[0] ?? ''

    expect(opening('es', 'martes')).toBe('Naciste un martes de abril de 1992')
    expect(opening('pt-br', 'numa terça')).toBe('Você nasceu numa terça de abril de 1992')
    expect(opening('en', 'Tuesday')).toBe('You were born on a Tuesday in April 1992')
  })
})
