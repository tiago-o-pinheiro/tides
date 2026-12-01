import { SUPPORTED_LOCALES, translate, type TranslationKey } from '@tides/translations'

export const MS_PER_DAY = 24 * 60 * 60 * 1000

const MOOD_KEYS: TranslationKey[] = [
  'today.mood.0',
  'today.mood.1',
  'today.mood.2',
  'today.mood.3',
  'today.mood.4',
]

const normalizeDescriptor = (value: string): string => value.trim().toLowerCase()

const LEGACY_DESCRIPTOR_ALIASES: ReadonlyMap<string, TranslationKey> = new Map(
  (
    [
      ['bright', 'today.mood.0'],
      ['radiante', 'today.mood.0'],
      ['radiant', 'today.mood.0'],
      ['at ease', 'today.mood.1'],
      ['a gusto', 'today.mood.1'],
      ['a gust', 'today.mood.1'],
      ['contente', 'today.mood.1'],
      ['en calma', 'today.mood.1'],
      ['calmat', 'today.mood.1'],
      ['em paz', 'today.mood.1'],
      ['serene', 'today.mood.1'],
      ['sereno', 'today.mood.1'],
      ['serè', 'today.mood.1'],
      ['light', 'today.mood.1'],
      ['leve', 'today.mood.1'],
      ['okay', 'today.mood.2'],
      ['bien', 'today.mood.2'],
      ['bé', 'today.mood.2'],
      ['tranquilo', 'today.mood.2'],
      ['foggy', 'today.mood.2'],
      ['difuso', 'today.mood.2'],
      ['emboirat', 'today.mood.2'],
      ['nublado', 'today.mood.2'],
      ['calm', 'today.mood.2'],
      ['restless', 'today.mood.3'],
      ['inquieto', 'today.mood.3'],
      ['inquiet', 'today.mood.3'],
      ['agitado', 'today.mood.3'],
      ['a mil', 'today.mood.3'],
      ['sad', 'today.mood.4'],
      ['triste', 'today.mood.4'],
      ['trist', 'today.mood.4'],
      ['weighed down', 'today.mood.4'],
      ['denso', 'today.mood.4'],
      ['feixuc', 'today.mood.4'],
      ['pesado', 'today.mood.4'],
      ['low', 'today.mood.4'],
      ['apagado', 'today.mood.4'],
      ['moix', 'today.mood.4'],
      ['pra baixo', 'today.mood.4'],
      ['adrift', 'today.mood.4'],
      ['a la deriva', 'today.mood.4'],
      ['à deriva', 'today.mood.4'],
    ] as const
  ).map(([descriptor, key]) => [normalizeDescriptor(descriptor), key]),
)

const descriptorToMoodKey: ReadonlyMap<string, TranslationKey> = (() => {
  const map = new Map<string, TranslationKey>(LEGACY_DESCRIPTOR_ALIASES)
  for (const locale of SUPPORTED_LOCALES) {
    for (const key of MOOD_KEYS) {
      map.set(normalizeDescriptor(translate({ id: key }, locale)), key)
    }
  }
  return map
})()

const moodKeyToEnglishLabel: ReadonlyMap<TranslationKey, string> = (() => {
  const map = new Map<TranslationKey, string>()
  for (const key of MOOD_KEYS) {
    map.set(key, translate({ id: key }, 'en'))
  }
  return map
})()

export const canonicalMoodLabel = (descriptor: string): string => {
  const key = descriptorToMoodKey.get(normalizeDescriptor(descriptor))
  if (key === undefined) return descriptor.trim()
  return moodKeyToEnglishLabel.get(key) ?? descriptor.trim()
}

export const round1 = (value: number): number => Math.round(value * 10) / 10

export const pct = (part: number, whole: number): number =>
  whole === 0 ? 0 : round1((part / whole) * 100)
