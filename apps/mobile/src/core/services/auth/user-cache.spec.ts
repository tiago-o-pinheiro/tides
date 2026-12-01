import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

vi.stubGlobal('__DEV__', false)

const secureStore = vi.hoisted(() => new Map<string, string>())

vi.mock('expo-secure-store', () => ({
  isAvailableAsync: async () => true,
  getItemAsync: async (key: string) => secureStore.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => {
    secureStore.set(key, value)
  },
  deleteItemAsync: async (key: string) => {
    secureStore.delete(key)
  },
}))

const ONBOARDED_AT = '2026-10-25T09:00:00.000Z'

const userOf = (id: string, onboardedAt: string | null, name: string | null = null): Models.User =>
  ({ id, name, onboardedAt }) as unknown as Models.User

const settleWrites = () => new Promise((resolve) => setTimeout(resolve, 0))

const load = async () => {
  vi.resetModules()
  return import('./user-cache')
}

describe('[userCache] onboardedAt latches one way', () => {
  beforeEach(() => {
    secureStore.clear()
  })

  it('Given the onboarded snapshot was cached, should keep it when a later write for the same account carries null', async () => {
    const cache = await load()

    cache.writeUserCache(userOf('u1', ONBOARDED_AT))
    cache.writeUserCache(userOf('u1', null, 'Ana'))
    await settleWrites()

    expect(await cache.readUserCache()).toMatchObject({ id: 'u1', name: 'Ana', onboardedAt: ONBOARDED_AT })
  })

  it('Given an onboarded account read from the phone at launch, should keep onboardedAt when a later write carries null', async () => {
    secureStore.set('tides.user.v1', JSON.stringify(userOf('u1', ONBOARDED_AT)))
    const cache = await load()

    await cache.readUserCache()
    cache.writeUserCache(userOf('u1', null, 'Ana'))
    await settleWrites()

    expect((await cache.readUserCache())?.onboardedAt).toBe(ONBOARDED_AT)
  })

  it('Given a later write with the server timestamp, should store the server timestamp', async () => {
    const cache = await load()
    const serverOnboardedAt = '2026-10-25T09:00:04.000Z'

    cache.writeUserCache(userOf('u1', ONBOARDED_AT))
    cache.writeUserCache(userOf('u1', serverOnboardedAt))
    await settleWrites()

    expect((await cache.readUserCache())?.onboardedAt).toBe(serverOnboardedAt)
  })

  it('Given another account, should write its onboardedAt as it comes', async () => {
    const cache = await load()

    cache.writeUserCache(userOf('u1', ONBOARDED_AT))
    cache.writeUserCache(userOf('u2', null))
    await settleWrites()

    expect(await cache.readUserCache()).toMatchObject({ id: 'u2', onboardedAt: null })
  })

  it('Given the cache was cleared at sign-out, should not carry the latch to the next write', async () => {
    const cache = await load()

    cache.writeUserCache(userOf('u1', ONBOARDED_AT))
    cache.clearUserCache()
    await settleWrites()
    cache.writeUserCache(userOf('u1', null))
    await settleWrites()

    expect((await cache.readUserCache())?.onboardedAt).toBeNull()
  })
})
