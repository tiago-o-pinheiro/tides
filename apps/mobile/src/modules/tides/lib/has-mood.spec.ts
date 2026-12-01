import { describe, expect, it } from 'vitest'
import { hasMood } from './has-mood'

describe('[hasMood]', () => {
  it('Given the slot she chose, should have a mood', () => {
    expect(hasMood({ moodSlot: 3, descriptor: 'inquieto' })).toBe(true)
    expect(hasMood({ moodSlot: 0, descriptor: '' })).toBe(true)
  })

  it('Given a word she wrote before slots existed, should have a mood', () => {
    expect(hasMood({ moodSlot: null, descriptor: 'sereno' } as never)).toBe(true)
    expect(hasMood({ descriptor: 'sereno' } as never)).toBe(true)
  })

  it('Given a page kept with no mood, an empty word and no slot, should have none', () => {
    expect(hasMood({ moodSlot: null, descriptor: '' } as never)).toBe(false)
    expect(hasMood({ descriptor: '   ' } as never)).toBe(false)
  })

  it('Given a slot outside the five words and no word, should have none', () => {
    expect(hasMood({ moodSlot: 9, descriptor: '' })).toBe(false)
  })
})
