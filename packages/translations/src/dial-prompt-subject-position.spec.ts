import { describe, expect, it } from 'vitest'
import { SUPPORTED_LOCALES, dictionaries, type SupportedLocale } from './translator'
import { type TranslationKey } from './translation.types'

const DIAL_PROMPT_KEYS: readonly TranslationKey[] = [
  'today.dial.prompt.morning',
  'today.dial.prompt.afternoon',
  'today.dial.prompt.evening',
  'today.dial.prompt.night',
  'entry.dream.dial-prompt',
]

/**
 * `moon-dial.tsx` stacks DialPrompt → orb → DialWord as one composition and the
 * held view joins them into a single spoken string, so the mood word is the
 * prompt's predicative complement, not a lemma. A Romance locale can keep that
 * grammatical by the locale's chosen posture:
 *
 * - `vacated`        — nothing occupies subject position, so a frozen adjective
 *                      falls back to default masculine singular. ES and PT-BR
 *                      hold inflecting mood words and this is their control.
 * - `no-inflection`  — the language has no adjective agreement to break.
 */
const SUBJECT_POSITION_BY_LOCALE: Record<
  SupportedLocale,
  'vacated' | 'no-inflection'
> = {
  en: 'no-inflection',
  es: 'vacated',
  'pt-br': 'vacated',
}

const FEMININE_DETERMINERS: Partial<Record<SupportedLocale, readonly string[]>> = {
  es: ['la', 'una', 'esta', 'esa', 'aquella', 'nuestra', 'otra', 'toda'],
  'pt-br': ['a', 'uma', 'esta', 'essa', 'aquela', 'nossa', 'outra', 'toda'],
}

const WHY_SUBJECT_POSITION_MUST_STAY_EMPTY = [
  'A bare feminine noun phrase in preverbal position becomes the subject the dial word must',
  'agree with, and the dictionary word is frozen masculine — so the prompt completes into a',
  'grammatical error for every reader, whatever their own gender. Keep the time of day inside',
  'a preposition or an adverbial ("hoy por la mañana", "hoje de manhã").',
].join(' ')

const openingWordOf = (value: string): string =>
  value.trim().split(/[\s,;:—–]+/u)[0]?.toLowerCase().replace(/[.,;:!?]+$/u, '') ?? ''

const opensWithAFeminineSubject = (locale: SupportedLocale, value: string): boolean =>
  (FEMININE_DETERMINERS[locale] ?? []).includes(openingWordOf(value))

describe('[translations] the mood dial completes into a grammatical sentence', () => {
  for (const locale of SUPPORTED_LOCALES) {
    const posture = SUBJECT_POSITION_BY_LOCALE[locale]

    if (posture === 'vacated') {
      it(`Given every dial prompt in ${locale}, should leave subject position empty`, () => {
        const offenders = DIAL_PROMPT_KEYS.filter((key) =>
          opensWithAFeminineSubject(locale, dictionaries[locale][key]),
        ).map((key) => `${locale} :: ${key} :: "${dictionaries[locale][key]}"`)

        expect(offenders, WHY_SUBJECT_POSITION_MUST_STAY_EMPTY).toEqual([])
      })
    }
  }
})

describe('[translations] feminine-subject detection', () => {
  const CAUGHT: ReadonlyArray<[SupportedLocale, string]> = [
    ['es', 'esta mañana se siente'],
    ['es', 'esta noche se siente'],
    ['es', 'la tarde se siente'],
    ['pt-br', 'esta manhã se sente'],
    ['pt-br', 'esta noite se sente'],
  ]

  const NOT_CAUGHT: ReadonlyArray<[SupportedLocale, string]> = [
    ['es', 'hoy por la mañana se siente'],
    ['es', 'hoy se siente'],
    ['es', 'al caer la tarde se siente'],
    ['es', 'ya de noche se siente'],
    ['pt-br', 'hoje de manhã se sente'],
    ['pt-br', 'hoje à noite se sente'],
  ]

  for (const [locale, prompt] of CAUGHT) {
    it(`Given "${prompt}" in ${locale}, should read as a feminine subject the dial word must agree with`, () => {
      expect(opensWithAFeminineSubject(locale, prompt)).toBe(true)
    })
  }

  for (const [locale, prompt] of NOT_CAUGHT) {
    it(`Given "${prompt}" in ${locale}, should read as an adverbial with nothing in subject position`, () => {
      expect(opensWithAFeminineSubject(locale, prompt)).toBe(false)
    })
  }
})
