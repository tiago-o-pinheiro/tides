import { describe, expect, it } from 'vitest'
import { ESSAY_MOOD_WORDS } from '@tides/models'
import { dictionaries } from '@tides/translations'

describe('[ESSAY_MOOD_WORDS]', () => {
  it('Given the dial’s five slots, should name each essay mood in the dial’s own order', () => {
    const dialWords = [0, 1, 2, 3, 4].map((slot) =>
      dictionaries.en[`today.mood.${slot}` as 'today.mood.0'].replace(' ', '-'),
    )

    expect(dialWords).toEqual([...ESSAY_MOOD_WORDS])
    expect([...ESSAY_MOOD_WORDS]).toEqual(['bright', 'at-ease', 'okay', 'restless', 'sad'])
  })
})
