import { describe, it, expect } from 'vitest'
import { createSeededRng } from '@tides/patterns'
import { dictionaries, SUPPORTED_LOCALES } from '@tides/translations'
import { moodSlotFromDescriptor } from '../modules/mood-entry/use-cases/_mood-slot-from-descriptor'
import { MOOD_SLOT, MOOD_SLOT_WEIGHTS, moodWordForSlot, pickMoodSlot } from './seed-mood-slot'

const drawSlots = (seed: string, count: number): number[] => {
  const rng = createSeededRng(seed)
  return Array.from({ length: count }, () => pickMoodSlot(rng))
}

describe('[MOOD_SLOT_WEIGHTS]', () => {
  it('Given the seeded slot distribution, should cover every slot the app can write and sum to one', () => {
    expect(MOOD_SLOT_WEIGHTS.map(([slot]) => slot)).toEqual([0, 1, 2, 3, 4])
    const total = MOOD_SLOT_WEIGHTS.reduce((sum, [, weight]) => sum + weight, 0)
    expect(total).toBeCloseTo(1, 10)
  })
})

describe('[pickMoodSlot]', () => {
  it('Given a long draw, should emit every slot including slot 0', () => {
    const counts = new Map<number, number>()
    for (const slot of drawSlots('mood-slot:coverage', 2000)) {
      counts.set(slot, (counts.get(slot) ?? 0) + 1)
    }
    expect([...counts.keys()].sort()).toEqual([0, 1, 2, 3, 4])
    expect(counts.get(MOOD_SLOT.bright)).toBeGreaterThan(0)
  })

  it('Given a long draw, should leave the middle slot dominant', () => {
    const counts = [0, 0, 0, 0, 0]
    for (const slot of drawSlots('mood-slot:dominance', 4000)) counts[slot] = (counts[slot] ?? 0) + 1
    const dominant = counts.indexOf(Math.max(...counts))
    expect(dominant).toBe(MOOD_SLOT.okay)
  })

  it('Given the same seed twice, should draw the same slots', () => {
    expect(drawSlots('mood-slot:repeat', 64)).toEqual(drawSlots('mood-slot:repeat', 64))
  })

  it('Given different seeds, should draw different slots', () => {
    expect(drawSlots('mood-slot:a', 64)).not.toEqual(drawSlots('mood-slot:b', 64))
  })
})

describe('[moodWordForSlot]', () => {
  it('Given each slot, should return the shipped word the app stores at that index', () => {
    expect(moodWordForSlot('en', MOOD_SLOT.bright)).toBe('bright')
    expect(moodWordForSlot('en', MOOD_SLOT.atEase)).toBe('at ease')
    expect(moodWordForSlot('en', MOOD_SLOT.okay)).toBe('okay')
    expect(moodWordForSlot('en', MOOD_SLOT.restless)).toBe('restless')
    expect(moodWordForSlot('en', MOOD_SLOT.sad)).toBe('sad')
  })

  it('Given a non-English locale, should return that locale word rather than the English one', () => {
    expect(moodWordForSlot('es', MOOD_SLOT.sad)).toBe(dictionaries.es['today.mood.4'])
    expect(moodWordForSlot('pt-br', MOOD_SLOT.bright)).toBe(dictionaries['pt-br']['today.mood.0'])
  })
})

describe('[moodWordForSlot + moodSlotFromDescriptor]', () => {
  it('Given a seeded row, should let the production recovery path read back the slot that was written', () => {
    for (const locale of SUPPORTED_LOCALES) {
      for (const slot of [0, 1, 2, 3, 4] as const) {
        expect(moodSlotFromDescriptor(moodWordForSlot(locale, slot))).toBe(slot)
      }
    }
  })
})
