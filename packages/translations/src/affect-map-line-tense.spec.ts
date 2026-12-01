import { describe, expect, it } from 'vitest'
import { translations as en } from './en'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'
import { type TranslationKey } from './translation.types'

// The affect map's window is thirty *entries*, not thirty days, so a line that
// locates itself in time is false for every user who does not check in daily —
// and the same rules forbid telling them which it is, so the line may not imply
// a span it cannot state. It reads as harmless warmth ("A little of each,
// lately.") and that is exactly how it got in. Spec: phase-6-affect-map, §3.2
// rules 6 and 7.

const AFFECT_MAP_LINE_KEYS: readonly TranslationKey[] = [
  'you.map.line.two',
  'you.map.line.one',
  'you.map.line.even',
  'you.map.line.thin',
  'you.map.line.first',
  'you.map.zero.primary',
]

const TEMPORAL_ADVERBS = {
  en: ['lately', 'recently', 'these days', 'right now', 'this month', 'nowadays'],
  es: ['últimamente', 'ultimamente', 'recientemente', 'ahora', 'este mes', 'estos días'],
  'pt-br': ['ultimamente', 'recentemente', 'agora', 'este mês', 'esses dias', 'atualmente'],
} as const

const DICTIONARIES = { en, es,  'pt-br': ptBr } as const

describe('[translations] the affect map line never locates itself in time', () => {
  for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
    const adverbs = TEMPORAL_ADVERBS[locale as keyof typeof TEMPORAL_ADVERBS]

    it(`Given the ${locale} dictionary, should carry no temporal adverb in any of the map lines`, () => {
      for (const key of AFFECT_MAP_LINE_KEYS) {
        const copy = dictionary[key].toLowerCase()
        const found = adverbs.filter((adverb) => copy.includes(adverb))
        expect(found, `[${locale}] "${key}" reads "${dictionary[key]}"`).toEqual([])
      }
    })
  }
})
