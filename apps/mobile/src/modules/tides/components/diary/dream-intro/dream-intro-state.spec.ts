import { beforeEach, describe, expect, it, vi } from 'vitest'

const store = vi.hoisted(() => ({
  values: new Map<string, string>(),
  failWrite: false,
  failRead: false,
  order: [] as string[],
}))

vi.mock('expo-secure-store', () => ({
  getItemAsync: async (key: string) => {
    if (store.failRead) throw new Error('read')
    return store.values.get(key) ?? null
  },
  setItemAsync: async (key: string, value: string) => {
    store.order.push('write')
    if (store.failWrite) throw new Error('write')
    store.values.set(key, value)
  },
}))

import { claimDreamIntro, dreamIntroKey, resetDreamIntroClaims } from './dream-intro-state'

describe('[claimDreamIntro]', () => {
  beforeEach(() => {
    store.values.clear()
    store.failWrite = false
    store.failRead = false
    store.order = []
    resetDreamIntroClaims()
  })

  it('Given a phone that never showed it, should mark it shown before presenting and present it once', async () => {
    const first = await claimDreamIntro('u1')

    expect(first).toBe(true)
    expect(store.values.get(dreamIntroKey('u1'))).toBe('shown')
  })

  it('Given it already shown on this phone, should never present it again, even after a relaunch', async () => {
    await claimDreamIntro('u1')
    resetDreamIntroClaims()

    expect(await claimDreamIntro('u1')).toBe(false)
  })

  it('Given two asks in one session, should present it at most once', async () => {
    const [a, b] = await Promise.all([claimDreamIntro('u1'), claimDreamIntro('u1')])

    expect([a, b].filter(Boolean)).toHaveLength(1)
  })

  it('Given the write failing, should suppress the intro rather than risk showing it again', async () => {
    store.failWrite = true

    expect(await claimDreamIntro('u1')).toBe(false)
  })

  it('Given the read failing, should suppress the intro', async () => {
    store.failRead = true

    expect(await claimDreamIntro('u1')).toBe(false)
  })

  it('Given another account on the same phone, should keep its own mark', async () => {
    await claimDreamIntro('u1')

    expect(await claimDreamIntro('u2')).toBe(true)
  })
})
