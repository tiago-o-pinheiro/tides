import { describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

vi.mock('../../../tides.layout', () => ({
  MOOD_WORD_KEYS: ['today.mood.0', 'today.mood.1', 'today.mood.2', 'today.mood.3', 'today.mood.4'],
  INTENSITY_KEYS: ['entry.intensity.0', 'entry.intensity.1', 'entry.intensity.2', 'entry.intensity.3', 'entry.intensity.4'],
  MOOD_WORD_COLOR_IDX: [4, 3, 2, 0, 1],
  moodWordIndexFromDescriptor: () => null,
}))

import { dayMoodOf } from './day-mood'

const t = (key: string) => key

const entry = (overrides: Partial<Models.MoodEntry>): Models.MoodEntry =>
  ({ descriptor: 'inquieto', intensity: 4, moodSlot: 3, ...overrides }) as Models.MoodEntry

describe('[dayMoodOf]', () => {
  it('Given the slot she chose, should name the word in the current language with its intensity and colour', () => {
    expect(dayMoodOf(entry({}), t)).toEqual({
      moodWord: 'today.mood.3',
      intensityWord: 'entry.intensity.3',
      colorIdx: 0,
    })
  })

  it('Given a word no slot can name, should keep the word she saved, in the neutral colour', () => {
    expect(dayMoodOf(entry({ moodSlot: null, descriptor: 'sereno' }), t)).toMatchObject({
      moodWord: 'sereno',
      colorIdx: 2,
    })
  })

  it('Given a page kept with no mood, should name neither a word nor an intensity', () => {
    expect(dayMoodOf(entry({ moodSlot: null, descriptor: '', intensity: 3 }), t)).toMatchObject({
      moodWord: '',
      intensityWord: null,
    })
  })
})
