import { dictionaries, SUPPORTED_LOCALES, type TranslationKey } from '@tides/translations'

const MOOD_WORD_KEYS: readonly TranslationKey[] = [
  'today.mood.0',
  'today.mood.1',
  'today.mood.2',
  'today.mood.3',
  'today.mood.4',
] as const

export const LEGACY_MOOD_WORD_INDEX: ReadonlyMap<string, number> = new Map<string, number>([
  ['en calma', 1],
  ['calmat', 1],
  ['em paz', 1],
  ['light', 1],
  ['leve', 1],
  ['hazy', 2],
  ['difuso', 2],
  ['emboirat', 2],
  ['calm', 2],
  ['tranquilo', 2],
  ['agitado', 3],
  ['a mil', 3],
  ['weighed down', 4],
  ['denso', 4],
  ['feixuc', 4],
  ['pesado', 4],
  ['low', 4],
  ['apagado', 4],
  ['moix', 4],
  ['pra baixo', 4],
])

const MOOD_WORD_INDEX_BY_DESCRIPTOR: ReadonlyMap<string, number> = (() => {
  const map = new Map<string, number>()
  MOOD_WORD_KEYS.forEach((key, slot) => {
    for (const locale of SUPPORTED_LOCALES) {
      const word = dictionaries[locale][key]
      if (typeof word === 'string' && word.length > 0 && !map.has(word)) {
        map.set(word, slot)
      }
    }
  })
  return map
})()

export const moodSlotFromDescriptor = (descriptor: string): number | null => {
  const word = descriptor.trim()
  if (word.length === 0) return null
  return (
    MOOD_WORD_INDEX_BY_DESCRIPTOR.get(word) ??
    LEGACY_MOOD_WORD_INDEX.get(word) ??
    null
  )
}
