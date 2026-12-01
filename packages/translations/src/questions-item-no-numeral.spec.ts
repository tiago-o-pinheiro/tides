import { describe, expect, it } from 'vitest'
import { SUPPORTED_LOCALES, dictionaries } from './translator'
import { type TranslationKey } from './translation.types'

// phase-7-questionnaire-spec.md §6.2 C2 bans numerals from the item surface —
// "not in an option, not a label, not an index" — because a number beside an
// option asserts a magnitude, and a magnitude is a score. The rendered walker
// in questions-item-surface.spec.tsx cannot see this: it mocks useTranslate to
// the identity function, so every assertion it makes is about a translation
// key rather than about the words a person reads. A locale that answered
// "How have your days been moving?" with "1 — slowly" would ship green.
const ITEM_PREFIX = 'you.questions.item.'

const WHY_THE_RULE_EXISTS = [
  'A numeral on an item prompt or an option label turns the set into a scale.',
  'phase-7-questionnaire-spec.md §6.2 C2 bans it in every position, and the ban is the',
  'reason the six sets can look unordered: the form asserts no magnitude for any item.',
  'Re-author the string without the digit. Do not allowlist the locale.',
].join(' ')

const isItemCopy = (key: string): boolean =>
  key.startsWith(ITEM_PREFIX) &&
  (key.endsWith('.prompt') || key.includes('.option.'))

const CONTAINS_DIGIT = /\p{Nd}/u

describe('[translations] the item surface carries no numeral, in any locale', () => {
  it('Given the ban only means anything if some item copy exists to check, should find item prompts and option labels to screen', () => {
    const screened = Object.keys(dictionaries.en).filter(isItemCopy)

    expect(screened.length).toBeGreaterThan(0)
    expect(screened.some((key) => key.endsWith('.prompt'))).toBe(true)
    expect(screened.some((key) => key.includes('.option.'))).toBe(true)
  })

  it.each(SUPPORTED_LOCALES)(
    'Given %s is read by a person rather than by the walker that mocks translation away, should carry no digit on any item prompt or option label',
    (locale) => {
      const withNumerals = Object.entries(dictionaries[locale])
        .filter(([key]) => isItemCopy(key))
        .filter(([, text]) => CONTAINS_DIGIT.test(text))
        .map(([key, text]) => `${key}: ${text}`)

      expect(withNumerals, WHY_THE_RULE_EXISTS).toEqual([])
    },
  )

  it('Given every locale must screen the same set, should hold the same item keys as the English the item set is authored in', () => {
    const englishItemKeys = Object.keys(dictionaries.en).filter(isItemCopy).sort()

    for (const locale of SUPPORTED_LOCALES) {
      const localeItemKeys = Object.keys(dictionaries[locale]).filter(isItemCopy).sort()

      expect(localeItemKeys, `${locale} screens a different item set than en`).toEqual(
        englishItemKeys,
      )
    }
  })

  it('Given a guard that never fires is indistinguishable from an absent one, should catch a digit wherever it is placed', () => {
    const placements: readonly string[] = [
      '1 — slowly',
      'Slowly (1)',
      'These past weeks, on a scale of 1 to 5, what pace have your days kept?',
      'Option 2',
    ]

    for (const placement of placements) {
      expect(CONTAINS_DIGIT.test(placement), placement).toBe(true)
    }


    const authored: readonly string[] = [
      dictionaries.en['you.questions.item.tempo.option.faster' as TranslationKey],
      dictionaries.es['you.questions.item.tempo.prompt' as TranslationKey],
    ]

    for (const value of authored) {
      expect(CONTAINS_DIGIT.test(value), value).toBe(false)
    }
  })
})
