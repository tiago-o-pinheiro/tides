import { describe, expect, it } from 'vitest'
import { dictionaries, type SupportedLocale } from './translator'

const locales: readonly SupportedLocale[] = ['en', 'es', 'pt-br']

const ZODIAC_SIGN_NAMES =
  'aries|áries|taurus|tauro|touro|gemini|géminis|gêmeos|cancer|cáncer|câncer|leo|leão|virgo|virgem|libra|scorpio|escorpio|escorpião|sagittarius|sagitario|sagitário|capricorn|capricornio|capricórnio|aquarius|acuario|aquário|pisces|piscis|peixes'

const ASTROLOGY_VOCABULARY = new RegExp(
  `astrolog|horoscop|horóscop|zodiac|zodíac|\\bnatal\\b|birth chart|carta natal|mapa natal|\\bsigns?\\b(?!\\s+(?:in|out|up)\\b)|\\bsignos?\\b|\\bsignes?\\b|ascendant|ascendente|(?<![\\p{L}])(${ZODIAC_SIGN_NAMES})(?![\\p{L}])`,
  'iu',
)

const REACHABLE_KEYS = [
  'today.first-run.unsaved',
  'today.first-run.unsaved.no-word',
  'today.line.first-day',
  'today.line.yesterday',
  'notify.new-insight.layerOff.title',
  'notify.new-insight.layerOff.body',
  'notify.daily-reminder.title',
  'notify.daily-reminder.body',
  'you.notifications.new-insight.layerOff.aside',
  'you.notifications.new-insight.sub',
  'you.notifications.new-insight.prompt',
  'you.notifications.daily-reminder.sub',
  'paywall.promise.layerOff',
  'paywall.stanza.layerOff.1',
  'paywall.stanza.layerOff.2',
  'paywall.stanza.layerOff.3',
  'today.trial-welcome.depth-sky.layerOff',
  'legal.notice.privacy.room-sky',
  'legal.notice.privacy.room-sky-limits-ios',
] as const

const REACHABLE_KEY_PREFIXES = ['notify.moon-phase.'] as const

const reachableKeysOf = (locale: SupportedLocale): string[] => {
  const keys = Object.keys(dictionaries[locale])
  return [
    ...REACHABLE_KEYS,
    ...keys.filter((key) => REACHABLE_KEY_PREFIXES.some((prefix) => key.startsWith(prefix))),
  ]
}

describe('[translations] keys reachable on iOS carry no astrology vocabulary', () => {
  it.each(locales)('%s names the Echoes tab and page consistently', (locale) => {
    expect(dictionaries[locale]['nav.notice']).toBe(dictionaries[locale]['notice.title'])
  })

  it.each(locales)('%s holds every reachable key', (locale) => {
    const lines = dictionaries[locale] as Record<string, string | undefined>

    for (const key of REACHABLE_KEYS) {
      expect(lines[key], `${locale} ${key}`).toBeTypeOf('string')
    }
  })

  it.each(locales)('%s reaches the moon-phase notification family', (locale) => {
    const moonPhaseKeys = reachableKeysOf(locale).filter((key) => key.startsWith('notify.moon-phase.'))

    expect(moonPhaseKeys.length).toBeGreaterThanOrEqual(8)
  })

  it.each(locales)('%s says no astrology word on any reachable key', (locale) => {
    const lines = dictionaries[locale] as Record<string, string>

    const offenders = reachableKeysOf(locale).filter((key) => ASTROLOGY_VOCABULARY.test(lines[key]!))

    expect(offenders).toEqual([])
  })

  it.each(locales)('%s keeps the moon-sign family out of the reachable set', (locale) => {
    expect(reachableKeysOf(locale).some((key) => key.startsWith('notify.moon-sign.'))).toBe(false)
  })

  it.each(locales)('%s control: the vocabulary pattern catches the unreachable astrology copy', (locale) => {
    const lines = dictionaries[locale] as Record<string, string>

    expect(ASTROLOGY_VOCABULARY.test(lines['notify.moon-sign.aries.title']!)).toBe(true)
    expect(ASTROLOGY_VOCABULARY.test(lines['echoes.astro.body']!)).toBe(true)
  })
})
