import { describe, expect, it } from 'vitest'
import { moodWordOfRow } from './row-mood-word'

const WORDS = ['calm', 'steady', 'restless', 'heavy', 'turbulent']

describe('[moodWordOfRow]', () => {
  it('Given a mood slot, should name it in the language of the person', () => {
    expect(moodWordOfRow({ moodSlot: 3, descriptor: '' }, WORDS)).toBe('heavy')
  })

  it('Given no slot and a free descriptor, should show it as written', () => {
    expect(moodWordOfRow({ moodSlot: null, descriptor: ' cansada ' }, WORDS)).toBe('cansada')
  })

  it('Given no mood at all, should show no word', () => {
    expect(moodWordOfRow({ moodSlot: null, descriptor: '  ' }, WORDS)).toBe('')
  })
})
