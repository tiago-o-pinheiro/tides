import { describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

vi.mock('../../modules/tides/tides.layout', () => ({
  MOOD_WORD_COLOR_IDX: [4, 3, 2, 0, 1],
  moodWordIndexFromDescriptor: (descriptor: string) => (descriptor === 'calm' ? 1 : null),
}))

import { heldMoodColorIdx } from './held-mood-color-idx'

const entry = (descriptor: string) => ({ descriptor }) as Models.MoodEntry

describe('[heldMoodColorIdx]', () => {
  it('Given no entry today, should leave the atmosphere untinted', () => {
    expect(heldMoodColorIdx(null, [])).toBeNull()
  })

  it('Given a canonical descriptor, should tint by its word slot', () => {
    expect(heldMoodColorIdx(entry('calm'), [])).toBe(3)
  })

  it('Given a descriptor saved in the local language, should find its slot among the local words', () => {
    expect(heldMoodColorIdx(entry('Bajo'), ['A gusto', 'Bien', 'Neutro', 'Bajo', 'Mal'])).toBe(0)
  })

  it('Given a descriptor no list knows, should leave the atmosphere untinted', () => {
    expect(heldMoodColorIdx(entry('???'), ['A gusto'])).toBeNull()
  })
})
