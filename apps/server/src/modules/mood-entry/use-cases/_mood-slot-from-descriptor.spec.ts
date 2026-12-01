import { describe, expect, it } from 'vitest'
import { dictionaries, SUPPORTED_LOCALES, type TranslationKey } from '@tides/translations'
import { LEGACY_MOOD_WORD_INDEX, moodSlotFromDescriptor } from './_mood-slot-from-descriptor'

const MOOD_WORD_KEYS: readonly TranslationKey[] = [
  'today.mood.0',
  'today.mood.1',
  'today.mood.2',
  'today.mood.3',
  'today.mood.4',
]

const RETIRED_DESCRIPTORS_AND_THEIR_SLOTS: ReadonlyArray<[string, number]> = [
  ['tranquilo', 2],
  ['agitado', 3],
  ['a mil', 3],
  ['leve', 1],
  ['em paz', 1],
  ['moix', 4],
  ['weighed down', 4],
]

const WHY_SHADOWING_IS_FATAL = [
  'A word retired from the dictionary survives only in LEGACY_MOOD_WORD_INDEX, and the current',
  'dictionary is consulted first — so adopting a retired word at a different slot silently',
  're-reads every entry a user saved under the old meaning. backfill-mood-slot.ts then writes',
  'that misreading to the database, where it cannot be undone. Pick another word.',
].join(' ')

describe('[moodSlotFromDescriptor]', () => {
  it.each(RETIRED_DESCRIPTORS_AND_THEIR_SLOTS)(
    'Given the retired descriptor "%s", should still recover slot %i so an old row keeps its place',
    (descriptor, slot) => {
      expect(moodSlotFromDescriptor(descriptor)).toBe(slot)
    },
  )

  it('Given a descriptor belonging to no dictionary, past or present, should return null rather than guess', () => {
    expect(moodSlotFromDescriptor('uma frase particular')).toBeNull()
  })

  it('Given the empty descriptor a page saved with no mood carries, should return null so the entry is stored without a slot', () => {
    expect(moodSlotFromDescriptor('')).toBeNull()
    expect(moodSlotFromDescriptor('   ')).toBeNull()
  })

  it.each(SUPPORTED_LOCALES)(
    'Given every current %s mood word, should recover the slot it is written at',
    (locale) => {
      MOOD_WORD_KEYS.forEach((key, slot) => {
        expect(moodSlotFromDescriptor(dictionaries[locale][key])).toBe(slot)
      })
    },
  )
})

describe('[LEGACY_MOOD_WORD_INDEX]', () => {
  it('Given every retired word, should not be re-adopted by any locale at a different slot', () => {
    const collisions = SUPPORTED_LOCALES.flatMap((locale) =>
      MOOD_WORD_KEYS.flatMap((key, slot) => {
        const word = dictionaries[locale][key]
        const retiredSlot = LEGACY_MOOD_WORD_INDEX.get(word)
        return retiredSlot === undefined || retiredSlot === slot
          ? []
          : [`${locale} ${key} is "${word}", which is retired at slot ${retiredSlot}`]
      }),
    )

    expect(collisions, WHY_SHADOWING_IS_FATAL).toEqual([])
  })

  it('Given the two words pt-BR retired for gender invariability, should hold both so their rows survive', () => {
    expect(LEGACY_MOOD_WORD_INDEX.get('tranquilo')).toBe(2)
    expect(LEGACY_MOOD_WORD_INDEX.get('agitado')).toBe(3)
  })
})
