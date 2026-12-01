import { describe, expect, it } from 'vitest'
import { translations as en } from './en'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'
import { type TranslationKey } from './translation.types'

const IDENTICAL_PREFIXES: readonly { prefix: string; reason: string }[] = [
  {
    prefix: 'you.appearance.language.option.',
    reason: 'Language endonyms — rendered in their own script, never translated',
  },
  {
    prefix: 'you.birth.date.month.short.',
    reason: 'Month abbreviations — Latin-rooted, several legitimately coincide',
  },
  {
    prefix: 'journey.special.weekly.range.',
    reason: 'Compact week range — day, month token and en dash only, no prose',
  },
  {
    prefix: 'astro.planet.',
    reason: 'Planet proper nouns — Latin-rooted, several legitimately coincide',
  },
  {
    prefix: 'astro.sign.',
    reason: 'Zodiac sign proper nouns — Latin-rooted, several legitimately coincide',
  },
]

const IDENTICAL_KEYS: readonly { key: TranslationKey; reason: string }[] = [
  {
    key: 'you.version',
    reason: 'Wordmark colophon — interpolation only',
  },
  {
    key: 'you.account.email.label',
    reason: 'pt-BR uses the loanword "Email" unchanged; Spanish diverges (Correo)',
  },
  {
    key: 'auth.email.field.email.label',
    reason: 'pt-BR uses the loanword "Email" unchanged; Spanish diverges (Correo)',
  },
  {
    key: 'you.tidesplus.header',
    reason: 'Untranslated product name "Tides+" in all locales, identical by design',
  },
  {
    key: 'today.trial-welcome.title',
    reason: 'Untranslated product name "Tides+" in all locales, identical by design',
  },
  {
    key: 'entry.place.from',
    reason: 'Bare dateline — the interpolated place is the whole string, identical by design',
  },
  {
    key: 'entry.capsule.mood',
    reason: 'Mood word and intensity word joined by a comma — the two interpolations are the whole string',
  },
  {
    key: 'entry.capsule.a11y',
    reason: 'Screen-reader label: the mood and the place joined by a comma — the two interpolations are the whole string',
  },
  {
    key: 'day.reply.tides.a11y',
    reason: 'Speaker label — the app name is the whole string',
  },
  {
    key: 'day.reply.signature',
    reason: 'Speaker label — the app name is the whole string',
  },
  {
    key: 'day.reading.signature',
    reason: 'Speaker label — the app name is the whole string',
  },
  {
    key: 'letter.signature',
    reason: 'Speaker label — the app name and the week range joined by a separator, both interpolated',
  },
  {
    key: 'theme.page.row.a11y',
    reason: 'Screen-reader row label — date, mood and quote joined by punctuation, all three interpolated',
  },
  {
    key: 'theme.page.row.a11y.no-mood',
    reason: 'Screen-reader row label — date and quote joined by punctuation, both interpolated',
  },
  {
    key: 'notice.sky.date.on.far',
    reason:
      'Bare day and month — the two interpolations are the whole caption, and the connective each language needs already lives inside you.natal.sky.month.*',
  },
  {
    key: 'you.words.row.a11y',
    reason: 'Screen-reader row label — the chosen word and its day count joined by punctuation, both interpolated',
  },
]

const isAllowed = (key: TranslationKey): boolean => {
  if (IDENTICAL_KEYS.some((entry) => entry.key === key)) return true
  return IDENTICAL_PREFIXES.some((entry) => key.startsWith(entry.prefix))
}

const TARGET_LOCALES = {
  es,
  'pt-br': ptBr,
} as const

describe('[translations] value divergence from EN', () => {
  for (const [locale, dictionary] of Object.entries(TARGET_LOCALES)) {
    it(`Given the ${locale} dictionary, should not leave any non-allowlisted value identical to EN`, () => {
      const offenders = (Object.keys(en) as TranslationKey[])
        .filter((key) => en[key].trim() === dictionary[key].trim())
        .filter((key) => !isAllowed(key))
        .map((key) => `${locale} :: ${key} :: "${dictionary[key].trim()}"`)

      expect(offenders).toEqual([])
    })
  }
})
