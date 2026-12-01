import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { translate, type SupportedLocale, type TranslationKey } from '@tides/translations'
import { renderImpression } from './render-impression'

const tFor =
  (locale: SupportedLocale) =>
  (id: TranslationKey, replace?: Record<string, string>): string =>
    translate({ id, replace: { appName: 'Tides', ...(replace ?? {}) } }, locale)

const impression = (
  sentence: Models.AwarenessSentence,
  evidence: Models.AwarenessImpression['evidence'] = { count: 9, since: '2026-10-04' },
): Models.AwarenessImpression => ({
  key: 'k',
  sentence,
  evidence,
  state: 'unverified',
  group: 'shifting',
})

const TODAY = '2026-10-18'

describe('[renderImpression] sentences', () => {
  it.each([
    ['en', 'shift.heavier', 'These past weeks, your days seem to have grown heavier.'],
    ['en', 'shift.lighter', 'These past weeks, your days seem to have grown lighter.'],
    ['es', 'shift.heavier', 'Estas últimas semanas, tus días parecen pesar más.'],
    ['es', 'shift.lighter', 'Estas últimas semanas, tus días parecen pesar menos.'],
    ['pt-br', 'shift.heavier', 'Nas últimas semanas, seus dias parecem estar pesando mais.'],
    ['pt-br', 'shift.lighter', 'Nas últimas semanas, seus dias parecem estar ficando mais leves.'],
  ] as const)('Given %s and %s, should say the shift in that voice', (locale, template, expected) => {
    const { sentence, parts } = renderImpression(impression({ template }), tFor(locale), TODAY)

    expect(sentence).toBe(expected)
    expect(parts).toEqual([{ text: expected, isMoodWord: false }])
  })

  it.each([
    ['en', 'theme-shift.more', 'Lately, more of your days seem to have touched on work.'],
    ['en', 'theme-shift.less', 'Lately, fewer of your days seem to have touched on work.'],
    ['en', 'theme-mood.heavier', 'Days that touch on work tend to feel heavier.'],
    ['en', 'theme-mood.lighter', 'Days that touch on work tend to feel lighter.'],
    ['es', 'theme-shift.more', 'Últimamente, tus días parecen hablar más de trabajo.'],
    ['es', 'theme-shift.less', 'Últimamente, tus días parecen hablar menos de trabajo.'],
    ['es', 'theme-mood.heavier', 'Los días que hablan de trabajo suelen pesar más.'],
    ['es', 'theme-mood.lighter', 'Los días que hablan de trabajo suelen pesar menos.'],
    ['pt-br', 'theme-shift.more', 'Ultimamente, seus dias parecem falar mais de trabalho.'],
    ['pt-br', 'theme-shift.less', 'Ultimamente, seus dias parecem falar menos de trabalho.'],
    ['pt-br', 'theme-mood.heavier', 'Os dias que falam de trabalho costumam pesar mais.'],
    ['pt-br', 'theme-mood.lighter', 'Os dias que falam de trabalho costumam ser mais leves.'],
  ] as const)('Given %s and %s on work, should fill the theme in the same locale', (locale, template, expected) => {
    const { sentence } = renderImpression(
      impression({ template, theme: 'work' }),
      tFor(locale),
      TODAY,
    )

    expect(sentence).toBe(expected)
  })

  it('Given a theme that carries its own preposition, should not double it', () => {
    const { sentence } = renderImpression(
      impression({ template: 'theme-shift.more', theme: 'self-worth' }),
      tFor('pt-br'),
      TODAY,
    )

    expect(sentence).toBe('Ultimamente, seus dias parecem falar mais do seu próprio valor.')
  })

  it.each([
    ['en', 'word-shift.more', 3, 'Lately, you seem to be reaching for the word restless more often.', 'restless'],
    ['en', 'word-shift.less', 0, 'Lately, you seem to be reaching for the word bright less often.', 'bright'],
    ['es', 'word-shift.more', 3, 'Últimamente, parece que vuelves más a menudo a la palabra inquieto.', 'inquieto'],
    ['pt-br', 'word-shift.less', 4, 'Ultimamente, parece que você volta menos vezes à palavra triste.', 'triste'],
  ] as const)('Given %s and %s, should mark the mood word read from the current locale', (locale, template, wordSlot, expected, word) => {
    const { sentence, parts } = renderImpression(
      impression({ template, wordSlot }),
      tFor(locale),
      TODAY,
    )

    expect(sentence).toBe(expected)
    expect(parts.filter((part) => part.isMoodWord)).toEqual([{ text: word, isMoodWord: true }])
    expect(parts.map((part) => part.text).join('')).toBe(expected)
  })

  it('Given the same slot in two locales, should print each locale its own dial word', () => {
    const slotThree = impression({ template: 'word-shift.more', wordSlot: 3 })

    expect(renderImpression(slotThree, tFor('en'), TODAY).sentence).toContain('restless')
    expect(renderImpression(slotThree, tFor('es'), TODAY).sentence).toContain('inquieto')
  })
})

describe('[renderImpression] evidence', () => {
  const evidenceOf = (
    locale: SupportedLocale,
    evidence: Models.AwarenessImpression['evidence'],
    today = TODAY,
  ) => renderImpression(impression({ template: 'shift.heavier' }, evidence), tFor(locale), today).evidence

  it('Given the evidence began this year, should name the month alone in every locale', () => {
    expect(evidenceOf('en', { count: 9, since: '2026-07-04' })).toBe("From what you’ve logged since July.")
    expect(evidenceOf('es', { count: 9, since: '2026-07-04' })).toBe('A partir de lo que has registrado desde julio.')
    expect(evidenceOf('pt-br', { count: 9, since: '2026-07-04' })).toBe('A partir do que você registrou desde julho.')
  })

  it('Given the evidence began in an earlier year, should add the year', () => {
    expect(evidenceOf('en', { count: 9, since: '2025-11-28' })).toBe("From what you’ve logged since November 2025.")
    expect(evidenceOf('es', { count: 9, since: '2025-11-28' })).toBe(
      'A partir de lo que has registrado desde noviembre de 2025.',
    )
    expect(evidenceOf('pt-br', { count: 9, since: '2025-11-28' })).toBe(
      'A partir do que você registrou desde novembro de 2025.',
    )
  })

  it.each([1, 2, 9, 139])('Given a count of %i, should never print it', (count) => {
    expect(evidenceOf('en', { count, since: '2026-07-04' })).not.toMatch(/\d/)
  })

  it('Given a single check-in, should read the same month line as any other', () => {
    expect(evidenceOf('en', { count: 1, since: '2026-07-04' })).toBe("From what you’ve logged since July.")
  })

  it('Given a since that is not a day, should say no evidence rather than a wrong one', () => {
    expect(evidenceOf('en', { count: 5, since: 'someday' })).toBe('')
    expect(evidenceOf('en', { count: 5, since: '2026-13-01' })).toBe('')
  })

  it('Given a today that is not a day, should say no evidence', () => {
    expect(evidenceOf('en', { count: 5, since: '2026-07-04' }, 'today')).toBe('')
  })
})
