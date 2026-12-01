import { describe, expect, it } from 'vitest'
import { hasMood, holdsMoodSlot } from './_has-mood'

describe('[hasMood]', () => {
  it('Given no slot and an empty descriptor, should read the entry as kept with no mood', () => {
    expect(hasMood({ moodSlot: null, descriptor: '' })).toBe(false)
  })

  it('Given no slot and a descriptor of spaces only, should read the entry as kept with no mood', () => {
    expect(hasMood({ moodSlot: null, descriptor: '   ' })).toBe(false)
  })

  it('Given a slot on the dial, should read the entry as holding a mood', () => {
    expect(hasMood({ moodSlot: 0, descriptor: 'bright' })).toBe(true)
    expect(hasMood({ moodSlot: 4, descriptor: 'low' })).toBe(true)
  })

  it('Given no slot and an old free word, should still read the entry as holding a mood', () => {
    expect(hasMood({ moodSlot: null, descriptor: 'thunderstruck' })).toBe(true)
  })

  it('Given a slot off the dial and an empty descriptor, should read the entry as kept with no mood', () => {
    expect(hasMood({ moodSlot: 9, descriptor: '' })).toBe(false)
  })
})

describe('[holdsMoodSlot]', () => {
  it('Given each slot on the dial, should hold it', () => {
    expect([0, 1, 2, 3, 4].every(holdsMoodSlot)).toBe(true)
  })

  it('Given null, a slot past the dial or a fraction, should hold none', () => {
    expect([null, -1, 5, 1.5].some(holdsMoodSlot)).toBe(false)
  })
})
