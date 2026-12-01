import { describe, expect, it } from 'vitest'
import { consumeHeldReachedBySave, markHeldReachedBySave } from './held-arrival'

describe('[held arrival]', () => {
  it('Given no save this session, when consumed, should report a plain arrival', () => {
    expect(consumeHeldReachedBySave()).toBe(false)
  })

  it('Given a save, when consumed, should report it once and then clear', () => {
    markHeldReachedBySave()

    expect(consumeHeldReachedBySave()).toBe(true)
    expect(consumeHeldReachedBySave()).toBe(false)
  })
})
