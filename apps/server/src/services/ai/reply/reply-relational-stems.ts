import type { SupportedLocale } from '@tides/translations'

export const RELATIONAL_STEMS: Record<SupportedLocale, ReadonlySet<string>> = {
  es: new Set('encaj cuadr cabe quepa sirve servi imagi conec combi cambi enlaz vincu coinc relac'.split(' ')),
  'pt-br': new Set('encai caibe cabe serve servi imagi conec combi mud lig coinc relac'.split(' ')),
  en: new Set('fit fits imagi show conne match chang rathe link tie relat coinc'.split(' ')),
}

export const META_STEMS: Record<SupportedLocale, ReadonlySet<string>> = {
  es: new Set('respu entra menci'.split(' ')),
  'pt-br': new Set('respo entra menci'.split(' ')),
  en: new Set('answe entry menti'.split(' ')),
}

const NUMBER_WORDS: Record<SupportedLocale, Readonly<Record<string, number>>> = {
  es: {
    dos: 2, ambos: 2, ambas: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12,
    trece: 13, catorce: 14, quince: 15, veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50, cien: 100, mil: 1000,
  },
  'pt-br': {
    dois: 2, duas: 2, ambos: 2, ambas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11,
    doze: 12, treze: 13, catorze: 14, quinze: 15, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, cem: 100, mil: 1000,
  },
  en: {
    two: 2, both: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
    thirteen: 13, fourteen: 14, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100, thousand: 1000,
  },
}

const AMBIGUOUS_ACROSS_LANGUAGES: ReadonlySet<string> = new Set(['dos', 'once'])

export const numberWordsFor = (locale: SupportedLocale): Readonly<Record<string, number>> => NUMBER_WORDS[locale]

export const numberWordsAnyLanguage = (locale: SupportedLocale): Readonly<Record<string, number>> => ({
  ...Object.fromEntries(
    Object.values(NUMBER_WORDS)
      .flatMap((words) => Object.entries(words))
      .filter(([word]) => !AMBIGUOUS_ACROSS_LANGUAGES.has(word)),
  ),
  ...NUMBER_WORDS[locale],
})
