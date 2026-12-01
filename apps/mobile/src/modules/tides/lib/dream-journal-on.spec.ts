import { describe, expect, it } from 'vitest'
import { dreamJournalOn } from './dream-journal-on'

describe('[dreamJournalOn]', () => {
  it('Given the switch on and a build that carries dreams, should open the dream door', () => {
    expect(dreamJournalOn({ dreamJournalEnabled: true }, true)).toBe(true)
  })

  it('Given the switch never touched, should keep the shipped flow', () => {
    expect(dreamJournalOn({}, true)).toBe(false)
    expect(dreamJournalOn(null, true)).toBe(false)
  })

  it('Given a build that does not carry dreams, should keep the door shut whatever the server says', () => {
    expect(dreamJournalOn({ dreamJournalEnabled: true }, false)).toBe(false)
  })
})
