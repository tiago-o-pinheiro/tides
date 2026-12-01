import { describe, expect, it } from 'vitest'
import { MIN_LOCATED_USERS } from './room-sky.config'

describe('[room-sky.config]', () => {
  it('Given the locked located-users floor, should still be 30 — lowering it needs Tiago, and a rename already lowered it once', () => {
    expect(MIN_LOCATED_USERS).toBe(30)
  })
})
