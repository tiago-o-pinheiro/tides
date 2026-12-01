import { afterEach, describe, expect, it } from 'vitest'
import { REPLY_SLOTS_MAX, replySlotsInFlight, tryAcquireReplySlot } from './reply-slots'

const held: Array<() => void> = []

afterEach(() => {
  while (held.length > 0) held.pop()?.()
})

describe('[reply slots]', () => {
  it('Given 20 replies in flight, should refuse the 21st until one is released', () => {
    for (let i = 0; i < REPLY_SLOTS_MAX; i += 1) {
      const release = tryAcquireReplySlot()
      expect(release).not.toBeNull()
      if (release) held.push(release)
    }
    expect(tryAcquireReplySlot()).toBeNull()

    held.pop()?.()
    const again = tryAcquireReplySlot()
    expect(again).not.toBeNull()
    if (again) held.push(again)
  })

  it('Given a release called twice, should free one slot only', () => {
    const release = tryAcquireReplySlot()
    release?.()
    release?.()
    expect(replySlotsInFlight()).toBe(0)
  })
})
